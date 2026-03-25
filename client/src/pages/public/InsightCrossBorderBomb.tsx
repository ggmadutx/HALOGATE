import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  Globe,
  ShieldAlert,
  Landmark,
  Scale,
  FileCheck,
  ShieldCheck,
  AlertCircle,
  Zap,
  Lock,
  Gavel,
  AlertTriangle,
  History,
  Fingerprint,
  FileText,
  Clock,
  Calendar,
  Building2,
  GitBranch,
  Network,
} from "lucide-react";

export default function InsightCrossBorderBomb() {
  useEffect(() => {
    const title = "The Cross-Border Ticking Bomb: Why Your US-EU Data Transfers Are Likely Illegal Today";
    const description = "Why your US-EU data transfers are likely illegal today and how to build a defensible cross-border transfer program using cryptographic safeguards.";
    const url = "https://halogate.io/insights/cross-border-bomb";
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
    { number: "1.0", title: "The Hook: The Fragile Bridge", id: "hook" },
    { number: "2.0", title: "The Lie: SCCs are a Shield", id: "the-lie" },
    { number: "3.0", title: "The Evidence: The Schrems II Fallout", id: "the-evidence" },
    { number: "4.0", title: "The Liability: Personal and Corporate Exposure", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Sovereign Key Orchestration", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Building the Bridge of Proof", id: "implementation-path" },
    { number: "7.0", title: "The TIA Evidence Archive", id: "evidence-archive" },
    { number: "8.0", title: "Conclusion: Adequacy is a Configuration", id: "conclusion" },
  ];

  const citations = [
    {
      title: "CJEU Judgment in Case C-311/18 (Schrems II)",
      url: "https://curia.europa.eu/juris/document/document.jsf?text=&docid=228677&pageIndex=0&doclang=EN",
      description: "The landmark ruling invalidating Privacy Shield and establishing the requirement for supplementary measures for SCC-based transfers."
    },
    {
      title: "EDPB Recommendations 01/2020 on measures that supplement transfer tools",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/recommendations/recommendations-012020-measures-supplement-transfer_en",
      description: "Official guidance on the technical, organizational, and legal measures required to make data transfers compliant post-Schrems II."
    },
    {
      title: "European Commission: Standard Contractual Clauses (SCCs)",
      url: "https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/standard-contractual-clauses-sccs_en",
      description: "The primary legal mechanism for transfers, which now requires a case-by-case assessment of the destination country's legal landscape."
    },
    {
      title: "EU-U.S. Data Privacy Framework (DPF)",
      url: "https://www.dataprivacyframework.gov/s/",
      description: "The 2023 adequacy decision which is currently facing legal challenges and requires stringent technical compliance."
    },
    {
      title: "Irish DPC: Fine and Order to Meta regarding transfers",
      url: "https://www.dataprotection.ie/en/news-media/press-releases/data-protection-commission-announces-conclusion-inquiry-meta",
      description: "The record €1.2 billion fine and order to suspend transfers, demonstrating the high cost of non-compliance."
    },
    {
      title: "NIST SP 800-57 Part 1: Recommendation for Key Management",
      url: "https://csrc.nist.gov/publications/detail/sp/800-57-part-1/rev-5/final",
      description: "Technical standards for cryptographic key management that underpin the required 'supplementary measures'."
    }
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Fragile Bridge",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
            Every day, billions of data points flow across the Atlantic, carrying the lifeblood of modern commerce. But the legal bridge supporting this flow is not made of reinforced concrete—it is made of paper. Since the Court of Justice of the European Union (CJEU) handed down the Schrems II decision, the reality of US-EU data transfers has been one of permanent legal instability. Your legal team says you are covered. They point to the Data Privacy Framework or the new SCCs. But in the eyes of a regulator, those are just promises. If you cannot technicaly prove that the data is shielded from foreign surveillance, the bridge is already collapsing.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Transfer Paradox
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                "You cannot sign away a regulator's power to inspect the technical reality of your data flows. If the importer can be compelled to decrypt the data, the transfer is potentially illegal from the moment of inception."
              </p>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: SCCs are a Shield",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry's greatest lie is that Standard Contractual Clauses (SCCs) are a complete compliance solution. For years, legal departments have treated SCCs as a "check-the-box" exercise. Sign the document, add it to the vendor file, and consider the risk mitigated.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Schrems II destroyed this fiction. The CJEU ruled that SCCs are only valid if they are accompanied by "supplementary measures" that ensure a level of protection essentially equivalent to that guaranteed within the EU. If the recipient country's laws (like FISA 702 in the US) allow for surveillance that exceeds European standards of proportionality and necessity, the SCCs are invalidated unless technical measures make the surveillance impossible.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <GitBranch className="h-5 w-5 text-amber-500" /> The Surveillance Reality
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Under US law, a cloud provider can be compelled to turn over data—and the keys to that data—without notifying the customer. This "backdoor" access is precisely what European regulators are targeting.
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Network className="h-5 w-5 text-amber-500" /> The Sub-Processor Cascade
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Your primary vendor might be in the EU, but if they use a US-based sub-processor (like AWS, Azure, or GCP), the data transfer risk cascaded to you. You are liable for the entire chain of custody.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: The Schrems II Fallout",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence is no longer theoretical. The Irish Data Protection Commission's record-breaking fine against Meta is the "Sputnik moment" for cross-border data transfers.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The €1.2 Billion Warning</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              In May 2023, Meta was fined €1.2 billion for its failure to implement appropriate technical measures to protect EU users' data from US surveillance. More importantly, they were ordered to suspend the transfer of personal data to the US. This wasn't just a fine; it was a business interruption event of catastrophic proportions.
            </p>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Scale className="h-5 w-5 text-teal-500" /> Transfer Compliance Metrics
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">€1.2B</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Largest fine for transfer non-compliance</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">100%</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Requirement for TIAs on every data flow</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">0%</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Effectiveness of 'Legal-Only' transfer guards</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EDPB's Recommendations 01/2020 explicitly state that when encryption is used as a supplementary measure, the keys must be held solely by the exporter (or a trusted third party in a jurisdiction with adequate protection). If the US-based importer has access to the keys, the measure is nullified.
          </p>
        </div>
      )
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: Personal and Corporate Exposure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-semibold">
            Data transfer violations are uniquely dangerous because they represent a continuous breach.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <Gavel className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Administrative Order Risk</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Fines are only half the problem. A regulator can issue an order to suspend data transfers immediately. For many SaaS companies, this means an instant shutdown of their EU operations. No data transfer, no service.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">C-Suite Personal Liability</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Signing off on a Transfer Impact Assessment (TIA) that you know to be technically deficient is a high-risk act. Under emerging liability frameworks, officers can be held personally responsible for "signing the confession"—affirming compliance that they cannot technically prove.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Sovereign Key Orchestration",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only defensible way to transfer personal data to a "non-adequate" jurisdiction is to ensure the data is encrypted and that the importer has zero access to the keys. This is **Sovereign Key Orchestration**.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">The Technical Pillars of Legal Adequacy</h4>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>1. Hold Your Own Key (HYOK):</strong> The encryption keys are generated and stored in the EU, under the sole control of the exporter. The US importer receives only encrypted blobs.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Network className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>2. Blind Processing:</strong> Use of Confidential Computing (TEEs) or client-side encryption ensures that processing occurs without the data being visible to the cloud provider's host OS.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Fingerprint className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>3. Cryptographic Provenance:</strong> Every key access event is logged to a tamper-proof ledger, providing proof that no unauthorized access (surveillance) occurred.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By shifting the focus from legal agreements to cryptographic barriers, you create a "Technical Adequacy" that persists regardless of the shifting political and legal landscape.
          </p>
        </div>
      )
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Building the Bridge of Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Adequacy is not a status you achieve; it is a configuration you maintain.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold">Inventory the Transfer Surface</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Map every data flow that crosses the Atlantic, including third-party API calls and cloud storage replicas.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold">Upgrade the TIA Methodology</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Replace generic Transfer Impact Assessments with technical audits of your encryption and key management infrastructure.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold">Implement HYOK for High-Risk Flows</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Deploy a sovereign key orchestration layer for PII flows to ensure that the US importer has zero technical access to the data.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "evidence-archive",
      number: "7.0",
      title: "The TIA Evidence Archive",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a regulatory inquiry, your TIA is only as good as the evidence backing it. A "Compliant Transfer" produces an immutable **Adequacy Record**. It contains:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-600 dark:text-gray-400 ml-4">
            <li>The technical specifications of the encryption (AES-256, etc.)</li>
            <li>Proof of key generation and storage within an EU-controlled HSM</li>
            <li>The policy-based access control list (ABAC) for key usage</li>
            <li>A tamper-proof audit trail of every key request and authorization</li>
            <li>A cryptographically signed attestation of technical safeguards</li>
          </ul>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-8 text-center">
              <Globe className="h-12 w-12 text-teal-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Build a Defensible Transfer Program</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Stop relying on paper shields. Start building a cross-border program based on cryptographic proof and sovereign key control.
              </p>
              <div className="flex justify-center gap-4">
                <a href="/request-demo" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700">
                  Request a Transfer Audit
                </a>
                <a href="/integrations" className="inline-flex items-center justify-center px-6 py-3 border border-teal-600 text-base font-medium rounded-md text-teal-600 bg-transparent hover:bg-teal-50">
                  Explore Key Orchestration
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      id: "conclusion",
      number: "8.0",
      title: "Conclusion: Adequacy is a Configuration",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal landscape of transatlantic data flows will continue to shift. Adequacy decisions will be challenged, invalidated, and renegotiated. Organizations that rely on these shifting sands are building on a fault line. The only permanent solution is to make the legal landscape irrelevant through technical sovereignity. When the data is encrypted and the keys are in your hand, the transfer is adequate by design, regardless of the jurisdiction.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we help you build that bridge—not with promises, but with cryptographic truth.
          </p>
        </div>
      )
    }
  ];

  return (
    <WhitepaperTemplate
      title="The Cross-Border Ticking Bomb"
      subtitle="Why Your US-EU Data Transfers Are Likely Illegal Today"
      description="Schrems II invalidated Privacy Shield. Your legal team said you were covered. Are you sure? Learn why traditional transfer mechanisms are failing and how cryptographic sovereign key orchestration provides the required supplementary measures."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      category="Regulatory Batch"
      badgeText="Compliance Strategy"
      abstract="The legal landscape for transferring personal data from the EU to the US is a minefield of shifting adequacy decisions and invalidated frameworks. Since the landmark Schrems II ruling, the reliance on Standard Contractual Clauses (SCCs) alone has been insufficient without 'supplementary measures' that provide a level of protection essentially equivalent to that guaranteed within the EU. This paper analyzes why traditional transfer mechanisms are failing and how cryptographic sovereign key orchestration provides the 'supplementary measures' required to make cross-border transfers legally defensible."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
