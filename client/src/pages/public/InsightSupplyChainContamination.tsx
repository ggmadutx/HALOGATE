import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck,
  FileText,
  FileWarning,
  Gavel,
  Globe,
  Link,
  Lock,
  Network,
  PackageCheck,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Target,
  Zap,
} from "lucide-react"

export default function InsightSupplyChainContamination() {
  useEffect(() => {
    const title = "Supply Chain Contamination: 4th-Party Vendor Risk";
    const description = "You vetted your vendor. Did you vet their vendors? Learn how 4th-party breaches become your problem and how DORA, GDPR, and the SEC are changing the rules for supply chain risk management.";
    const url = "https://halogate.io/insights/supply-chain-contamination";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMetaTag('og:title', title);
    setMetaTag('og:description', description);
    setMetaTag('og:type', 'article');
    setMetaTag('og:url', url);
    setMetaTag('og:image', image);
    setMetaTag('og:site_name', 'Halogate');
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', title, false);
    setMetaTag('twitter:description', description, false);
    setMetaTag('twitter:image', image, false);
    setMetaTag('description', description, false);

    return () => { document.title = 'Halogate'; };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The Illusion of the Direct Relationship", id: "direct-illusion" },
    { number: "2.0", title: "Anatomy of a 4th-Party Breach: The SolarWinds Effect", id: "solarwinds-effect" },
    { number: "3.0", title: "DORA and the EU Mandate for Sub-Outsourcing Oversight", id: "dora-mandate" },
    { number: "4.0", title: "SEC and GDPR: The Liability of Silence", id: "liability-silence" },
    { number: "5.0", title: "Quantifying 4th-Party Concentration Risk", id: "concentration-risk" },
    { number: "6.0", title: "Solution Framework: Cryptographic SBOM Verification", id: "solution-framework" },
    { number: "7.0", title: "Operationalizing Supply Chain Integrity", id: "operational-integrity" },
    { number: "8.0", title: "Conclusion: Moving Beyond Blind Trust", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GAO Report: SolarWinds Supply Chain Attack",
      url: "https://www.gao.gov/products/gao-21-105010",
      description: "Comprehensive analysis of how one trusted vendor compromised 18,000 organizations.",
    },
    {
      title: "Regulation (EU) 2022/2554: Digital Operational Resilience Act (DORA), Article 28",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description: "Mandating management of ICT third-party risk, including sub-outsourcing.",
    },
    {
      title: "SEC Final Rule on Cybersecurity Risk Management, Strategy, Governance, and Incident Disclosure",
      url: "https://www.sec.gov/files/rules/final/2023/33-11216.pdf",
      description: "Requirements for disclosing material incidents, regardless of where they occur in the supply chain.",
    },
    {
      title: "GDPR Article 28: Processor and Sub-processor Liability",
      url: "https://gdpr-info.eu/art-28-gdpr/",
      description: "Establishing the chain of responsibility from controllers to sub-processors.",
    },
    {
      title: "ENISA Threat Landscape for Supply Chain Attacks",
      url: "https://www.enisa.europa.eu/publications/enisa-threat-landscape-for-supply-chain-attacks",
      description: "Technical report on emerging vectors in software and service supply chains.",
    },
    {
      title: "FSB Effective Practices for Cyber Incident Response and Recovery",
      url: "https://www.fsb.org/2020/10/effective-practices-for-cyber-incident-response-and-recovery-final-report/",
      description: "Global standards for financial institutions managing supply chain failures.",
    },
    {
      title: "NIST SP 800-161: Cybersecurity Supply Chain Risk Management Practices",
      url: "https://csrc.nist.gov/publications/detail/sp/800-161/rev-1/final",
      description: "Federal guidance for managing cybersecurity risks throughout the supply chain.",
    },
  ];

  const sections = [
    {
      id: "direct-illusion",
      number: "1.0",
      title: "The Illusion of the Direct Relationship",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the modern enterprise, the "perimeter" is a fiction. You don't just run software; you run a massive, un-mapped graph of dependencies. When you vet a direct SaaS vendor (your 3rd party), you are looking at the tip of an iceberg. Below the waterline lies a complex web of 4th, 5th, and 6th-party sub-processors.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> The Trust Gap
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Trust is not transitive, but risk is. You may trust your vendor, but do you trust their vendors' vendors?"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Supply Chain Contamination occurs when a vulnerability or breach at a sub-processor (the 4th party) travels upstream to compromise your data or operations. Traditional Third-Party Risk Management (TPRM) is structurally incapable of seeing these risks. A spreadsheet questionnaire sent to Vendor A cannot tell you that Vendor A's cloud storage provider (Vendor B) has a misconfigured S3 bucket.
          </p>
        </div>
      ),
    },
    {
      id: "solarwinds-effect",
      number: "2.0",
      title: "Anatomy of a 4th-Party Breach: The SolarWinds Effect",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 2020 SolarWinds attack remains the gold standard for supply chain contamination. By compromising a single piece of monitoring software (Orion), the attackers gained access to 18,000 organizations, including multiple US federal agencies and Fortune 500 companies.
          </p>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Activity className="h-5 w-5 text-amber-500" /> Case Study: The Contamination Path
            </h4>
            <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
              <p>1. <strong>Source:</strong> Compromise of the build environment at SolarWinds (Vendor).</p>
              <p>2. <strong>Delivery:</strong> Malicious code ("Sunburst") inserted into a digitally signed update.</p>
              <p>3. <strong>Propagation:</strong> Customers (You) download the "trusted" update, bypassing security perimeters.</p>
              <p>4. <strong>Execution:</strong> Attacker gains back-door access to the customer's inner sanctum.</p>
            </div>
            <p className="text-xs text-gray-500 mt-4 italic">Result: 18,000+ organizations compromised via one trusted sub-processor relationship. Source: GAO Report 21-105010.</p>
          </div>
        </div>
      ),
    },
    {
      id: "dora-mandate",
      number: "3.0",
      title: "DORA and the EU Mandate for Sub-Outsourcing Oversight",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators have finally caught up to the technical reality of sub-outsourcing. The **Digital Operational Resilience Act (DORA)**, effective 2025, represents a fundamental shift. It is no longer enough to have a "right to audit" clause in your contract.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-teal-500" /> Article 28(2)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">Financial entities must ensure that contracts with ICT third-party service providers include provisions on whether sub-outsourcing of a critical or important function is permitted and, if so, the conditions applying to such sub-outsourcing.</p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> Continuous Monitoring
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">DORA requires organizations to maintain a register of information on all contractual arrangements for the use of ICT services, including the entire chain of sub-processors.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "liability-silence",
      number: "4.0",
      title: "SEC and GDPR: The Liability of Silence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal risk of a supply chain breach is compounded by new disclosure requirements. Under the **SEC Cybersecurity Risk Management Rules**, public companies must disclose a "material" incident within four days of determination. This includes incidents that occur on 3rd or 4th-party systems if they impact the registrant.
          </p>
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" /> The GDPR Chain of Liability
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              Under <strong>GDPR Article 28</strong>, a data processor cannot engage a sub-processor without the prior written consent of the controller. If that sub-processor fails to fulfill its data protection obligations, the original processor remains "fully liable to the controller." However, for the CISO, this legal liability translates to operational disaster. If you don't know who the sub-processor is, you cannot report the breach to the DPA within 72 hours.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "concentration-risk",
      number: "5.0",
      title: "Quantifying 4th-Party Concentration Risk",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The hidden danger of modern SaaS is concentration. You may have 10 different "best-of-breed" vendors for CRM, HR, Billing, and Support. However, if all 10 of them use the same identity provider (Okta) or the same cloud region (AWS us-east-1), you have a massive, un-calculated single point of failure.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-bold text-gray-900 dark:text-white">Concentration Vectors</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Zap className="h-4 w-4 text-amber-500 mt-1 shrink-0" />
                  <span><strong>Cloud Monoculture:</strong> 85% of critical SaaS vendors rely on just three infrastructure providers.</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Zap className="h-4 w-4 text-amber-500 mt-1 shrink-0" />
                  <span><strong>Component Monoculture:</strong> Thousands of independent apps may all rely on the same open-source library (e.g., Log4j).</span>
                </li>
              </ul>
            </div>
            <Card className="bg-gray-50 dark:bg-white/5 border-none p-6">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-dashed border-teal-500/20 animate-spin-slow"></div>
                  <ShieldCheck className="h-12 w-12 text-teal-500" />
                </div>
                <p className="text-[10px] text-center text-gray-500 italic">"If one vendor fails, you have an incident. If one 4th-party fails, you have a systemic collapse."</p>
              </div>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "6.0",
      title: "Solution Framework: Cryptographic SBOM Verification",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Spreadsheets cannot solve the 4th-party problem. The speed of the modern supply chain requires a technical solution: <strong>Verifiable Software Bill of Materials (SBOMs)</strong>.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Halogate proposes a framework where every vendor must provide a cryptographically signed SBOM that is anchored to a public blockchain. This creates a "Chain of Integrity" that can be audited in real-time.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex flex-col items-center gap-2">
                  <PackageCheck className="h-10 w-10 text-teal-500" />
                  <span className="text-xs font-bold uppercase">Vendor SBOM</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2">
                  <Lock className="h-10 w-10 text-teal-600" />
                  <span className="text-xs font-bold uppercase">Crypto Anchor</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2">
                  <Eye className="h-10 w-10 text-teal-500" />
                  <span className="text-xs font-bold uppercase">Real-time Audit</span>
                </div>
              </div>
              <p className="text-center mt-8 text-sm text-gray-600 dark:text-gray-400 italic">
                By anchoring SBOMs, an organization can instantly verify if a newly discovered vulnerability in a 4th-party library affects their production environment.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "operational-integrity",
      number: "7.0",
      title: "Operationalizing Supply Chain Integrity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            How do you move from "Risk Assessment" to "Risk Resilience"? Implementation requires four key architectural shifts.
          </p>
          <div className="space-y-4">
            {[
              { phase: "Phase 1: Sub-Processor Discovery", action: "Automate the mapping of Vendor 3rd-party disclosures. Use Halogate to verify that what's in the contract matches what's in the packet traffic.", icon: Search },
              { phase: "Phase 2: Contractual Anchoring", action: "Require vendors to provide live, cryptographically signed registries of sub-processors as a condition of service.", icon: FileCheck },
              { phase: "Phase 3: Concentration Auditing", action: "Map all vendors to their underlying cloud regions and critical libraries. Identify where a single failure at Vendor B crashes your entire business.", icon: Network },
              { phase: "Phase 4: Real-time Incident Mapping", action: "Connect your threat intelligence to your 4th-party graph. When a breach is reported at a sub-processor, your dashboard should instantly light up the impacted services.", icon: Activity },
            ].map((item, index) => (
              <div key={index} className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">{index + 1}</div>
                <div>
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{item.phase}</h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{item.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "8.0",
      title: "Conclusion: Moving Beyond Blind Trust",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The supply chain is the most vulnerable frontier of the modern enterprise. As long as organizations rely on "blind trust" and annual questionnaires, they are effectively gambling with their legal and professional futures.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            "The 2026 standard for supply chain risk is not 'did you vet the vendor,' but 'did you verify the chain,'" says Geoffrey Madu, CEO of Halogate. "The companies that survive the next SolarWinds-level event will be those that have moved from trust to cryptographic proof."
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4">Is Your Supply Chain Contaminated?</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto">
                Move from "blind trust" to cryptographic verification with Halogate's supply chain risk framework.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" className="font-bold" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 font-bold" data-testid="button-verify-supply-chain">
                    Verify Supply Chain Proof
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
      title="Supply Chain Contamination: How Your 4th-Party Vendor's Breach Becomes Your Problem"
      subtitle="You vetted your vendor. Did you vet their vendors? The SolarWinds attack reached 18,000 organizations through one trusted supplier."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      abstract="The modern enterprise relies on a complex web of SaaS providers, cloud infrastructure, and outsourced services. While 3rd-party risk management (TPRM) is a well-established discipline, the threat of 4th-party risk—the vendors of your vendors—remains a massive blind spot for most organizations. This whitepaper examines the anatomy of supply chain attacks, analyzes the regulatory landscape (DORA, SEC, GDPR), and provides a framework for mapping 4th-party exposure using cryptographic verification."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
    />
  );
}
