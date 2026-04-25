import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  FileCheck,
  FileText,
  Fingerprint,
  Gavel,
  GitBranch,
  Globe,
  History,
  Landmark,
  Lock,
  Network,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightCrossBorderBomb() {
  useEffect(() => {
    const title =
      "Schrems II and the EU-U.S. Data Privacy Framework: The Legal Architecture of Cross-Border Transfers";
    const description =
      "A research-oriented analysis of the evolving requirements for transatlantic data flows, focusing on 'supplementary measures' and sovereign key orchestration.";
    const url = "https://halogate.io/insights/cross-border-bomb";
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
    {
      number: "1.0",
      title: "Introduction: The Permanent Instability of Transatlantic Flows",
      id: "permanent-instability",
    },
    {
      number: "2.0",
      title: "The Schrems II Decision: Invalidation of Privacy Shield",
      id: "schrems-ii",
    },
    {
      number: "3.0",
      title: "Standard Contractual Clauses (SCCs): The New Baseline",
      id: "sccs-baseline",
    },
    {
      number: "4.0",
      title: "Transfer Impact Assessments (TIAs): Methodological Requirements",
      id: "tias-methodology",
    },
    {
      number: "5.0",
      title: "EDPB Recommendations 01/2020: Supplementary Measures",
      id: "edpb-recommendations",
    },
    {
      number: "6.0",
      title: "The EU-U.S. Data Privacy Framework (DPF): A Fragile Adequacy",
      id: "dpf-adequacy",
    },
    {
      number: "7.0",
      title: "Case Study: Meta and the €1.2B Irish DPC Fine",
      id: "meta-case-study",
    },
    {
      number: "8.0",
      title: "Technical Safeguards: Sovereign Key Orchestration",
      id: "technical-safeguards",
    },
    {
      number: "9.0",
      title: "FISA 702 and Executive Order 14086: The Surveillance Conflict",
      id: "surveillance-conflict",
    },
    {
      number: "10.0",
      title: "Verifiable Adequacy: The Role of Cryptographic Proofs",
      id: "verifiable-adequacy",
    },
    {
      number: "11.0",
      title: "Conclusion: Technical Sovereignty as the Final Safe Harbor",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "CJEU Judgment in Case C-311/18 (Schrems II)",
      url: "https://curia.europa.eu/juris/document/document.jsf?text=&docid=228677&pageIndex=0&doclang=EN",
      description:
        "The landmark ruling invalidating Privacy Shield and establishing the requirement for supplementary measures for SCC-based transfers.",
    },
    {
      title: "EDPB Recommendations 01/2020 on measures that supplement transfer tools",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/recommendations/recommendations-012020-measures-supplement-transfer_en",
      description:
        "Official guidance on the technical, organizational, and legal measures required to make data transfers compliant post-Schrems II.",
    },
    {
      title: "European Commission: Standard Contractual Clauses (SCCs)",
      url: "https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/standard-contractual-clauses-sccs_en",
      description:
        "The primary legal mechanism for transfers, which now requires a case-by-case assessment of the destination country's legal landscape.",
    },
    {
      title: "EU-U.S. Data Privacy Framework (DPF)",
      url: "https://www.dataprivacyframework.gov/s/",
      description:
        "The 2023 adequacy decision which is currently facing legal challenges and requires stringent technical compliance.",
    },
    {
      title: "Irish DPC: Fine and Order to Meta regarding transfers",
      url: "https://www.dataprotection.ie/en/news-media/press-releases/data-protection-commission-announces-conclusion-inquiry-meta",
      description:
        "The record €1.2 billion fine and order to suspend transfers, demonstrating the high cost of non-compliance.",
    },
    {
      title: "NIST SP 800-57 Part 1: Recommendation for Key Management",
      url: "https://csrc.nist.gov/publications/detail/sp/800-57-part-1/rev-5/final",
      description:
        "Technical standards for cryptographic key management that underpin the required 'supplementary measures'.",
    },
  ];

  const sections = [
    {
      id: "permanent-instability",
      number: "1.0",
      title: "Introduction: The Permanent Instability of Transatlantic Flows",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transfer of personal data from the European Economic Area (EEA) to the United States
            is one of the most legally complex and unstable operations in modern business. Since the
            invalidation of the Safe Harbor agreement in 2015 and the subsequent collapse of the
            Privacy Shield in 2020, organizations have operated in a state of permanent legal
            ambiguity.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While new frameworks like the EU-U.S. Data Privacy Framework (DPF) provide temporary
            relief, the fundamental conflict remains: the EEA's high standards for privacy and data
            protection are often at odds with the national security and surveillance laws of the
            United States. This research examines the technical and legal requirements for
            establishing "equivalent protection" and the role of supplementary cryptographic
            measures in securing cross-border data flows.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Globe className="h-5 w-5 text-teal-500" /> The Jurisdictional Conflict
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                Cross-border compliance is not merely a contractual exercise; it is a technical
                challenge. When data leaves the EEA, the controller's responsibility does not end;
                it intensifies, requiring verifiable proof that the data is shielded from
                unauthorized foreign access.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "schrems-ii",
      number: "2.0",
      title: "The Schrems II Decision: Invalidation of Privacy Shield",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In July 2020, the Court of Justice of the European Union (CJEU) handed down the landmark
            Schrems II decision (Case C-311/18). The Court invalidated the EU-U.S. Privacy Shield,
            citing the overreaching nature of US surveillance programs (such as FISA 702 and EO
            12333) and the lack of effective judicial redress for EU citizens.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Scale className="h-4 w-4 text-teal-500" /> CJEU Findings
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• US surveillance not limited to 'strictly necessary'</li>
                  <li>• Lack of actionable rights for EU data subjects</li>
                  <li>• Primacy of EU fundamental rights in transfers</li>
                  <li>• Responsibility on controllers to verify adequacy</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-teal-500" /> Structural Impact
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Immediate invalidation of Privacy Shield</li>
                  <li>• SCCs remained valid but 'conditionally'</li>
                  <li>• Requirement for supplementary measures</li>
                  <li>• Mandate for case-by-case TIAs</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "sccs-baseline",
      number: "3.0",
      title: "Standard Contractual Clauses (SCCs): The New Baseline",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Following Schrems II, the European Commission released modernized Standard Contractual
            Clauses (SCCs) in June 2021. These clauses include specific modules for different
            transfer scenarios (C2C, C2P, P2P, P2C) and incorporate the CJEU's requirements for
            transparency and data subject rights.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            However, SCCs are purely contractual. They cannot override the national laws of the
            recipient country. If the laws of the US compel a service provider to disclose data, the
            SCCs do not provide protection. This "contractual gap" is what necessitates technical
            supplementary measures.
          </p>
        </div>
      ),
    },
    {
      id: "tias-methodology",
      number: "4.0",
      title: "Transfer Impact Assessments (TIAs): Methodological Requirements",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A Transfer Impact Assessment (TIA) is a documented analysis of the legal and technical
            risks associated with a specific data flow. It is no longer a "check-the-box" exercise;
            it must be a rigorous, case-specific evaluation of the recipient country's legal
            landscape and the effectiveness of the safeguards in place.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Four Pillars of a Defensible TIA
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "Legal Analysis",
                  items: [
                    "Assessment of FISA 702/EO 12333",
                    "Redress mechanisms in destination",
                    "History of surveillance requests",
                  ],
                  icon: Landmark,
                },
                {
                  title: "Technical Safeguards",
                  items: [
                    "End-to-end encryption standards",
                    "Key management location (HYOK)",
                    "Confidential computing usage",
                  ],
                  icon: Lock,
                },
                {
                  title: "Organizational Measures",
                  items: [
                    "Law enforcement response policies",
                    "Transparency reporting frequency",
                    "Internal access control auditing",
                  ],
                  icon: Building2,
                },
                {
                  title: "Risk Mitigation",
                  items: [
                    "Data pseudonymization",
                    "Edge processing implementation",
                    "Cryptographic proof of non-access",
                  ],
                  icon: ShieldCheck,
                },
              ].map((group) => (
                <Card
                  key={group.title}
                  className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
                >
                  <CardContent className="py-5">
                    <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                      <group.icon className="h-4 w-4 text-teal-500" /> {group.title}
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
        </div>
      ),
    },
    {
      id: "edpb-recommendations",
      number: "5.0",
      title: "EDPB Recommendations 01/2020: Supplementary Measures",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EDPB's Recommendations 01/2020 provide the definitive technical roadmap for
            cross-border compliance. The guidance is clear: where the legal system of the recipient
            country does not provide adequate protection, the controller *must* implement
            supplementary technical measures that prevent the importer from accessing the data in
            unencrypted form.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Zap className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">The 'Unbroken' Encryption Standard</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                For encryption to be a valid supplementary measure, the keys must be held solely by
                the data exporter or a trusted third party within a jurisdiction with 'adequate'
                protection. If the US importer holds the keys, the measure is nullified.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "dpf-adequacy",
      number: "6.0",
      title: "The EU-U.S. Data Privacy Framework (DPF): A Fragile Adequacy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In July 2023, the European Commission adopted an adequacy decision for the EU-U.S. Data
            Privacy Framework (DPF). This followed Executive Order 14086, which introduced new
            safeguards for US intelligence activities and established the Data Protection Review
            Court (DPRC).
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While the DPF provides a current legal basis for transfers to certified US
            organizations, it is already facing legal challenges (Schrems III). Organizations that
            rely solely on the DPF without implementing technical "supplementary measures" are
            effectively betting on the long-term survival of a framework that history suggests is
            fragile.
          </p>
        </div>
      ),
    },
    {
      id: "meta-case-study",
      number: "7.0",
      title: "Case Study: Meta and the €1.2B Irish DPC Fine",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In May 2023, the Irish Data Protection Commission (DPC) fined Meta €1.2 billion for its
            continued transfer of personal data to the US in violation of Schrems II. The DPC noted
            that Meta's use of SCCs did not address the risks to the fundamental rights and freedoms
            of EU users identified by the CJEU.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This enforcement action—the largest in GDPR history—demonstrated that regulators are
            willing to issue catastrophic fines and, more importantly, orders to *suspend* data
            transfers. For many organizations, the suspension order is a greater threat than the
            fine, as it effectively shuts down their ability to serve European customers from
            US-based infrastructure.
          </p>
        </div>
      ),
    },
    {
      id: "technical-safeguards",
      number: "8.0",
      title: "Technical Safeguards: Sovereign Key Orchestration",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only permanent solution to the transatlantic conflict is technical sovereignty
            through Sovereign Key Orchestration. This involves a "Hold Your Own Key" (HYOK)
            architecture where the encryption keys are generated and stored within the EEA, ensuring
            that the US importer only ever processes ciphertext.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-teal-500" /> Cryptographic Barrier
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  By ensuring that the US importer has zero technical access to the decryption keys,
                  the exporter fulfills the EDPB requirement for 'effective' supplementary measures.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <Network className="h-4 w-4 text-teal-500" /> Confidential Computing
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The use of Trusted Execution Environments (TEEs) allows for data processing in the
                  US while keeping the data encrypted in memory, shielded from the host OS and
                  foreign surveillance.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "surveillance-conflict",
      number: "9.0",
      title: "FISA 702 and Executive Order 14086: The Surveillance Conflict",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The fundamental conflict in transatlantic flows is rooted in Section 702 of the Foreign
            Intelligence Surveillance Act (FISA), which allows the US government to compel
            "electronic communication service providers" to disclose data.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While EO 14086 introduced concepts of "proportionality" and "necessity" into US
            intelligence activities, these are executive-level self-restraints rather than statutory
            rights. From a European perspective, as long as FISA 702 exists in its current form, any
            transfer to a US service provider carries an inherent risk of "unauthorized" access that
            must be mitigated through technical means.
          </p>
        </div>
      ),
    },
    {
      id: "verifiable-adequacy",
      number: "10.0",
      title: "Verifiable Adequacy: The Role of Cryptographic Proofs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Compliance in 2026 requires more than a TIA on file; it requires a "Verifiable Adequacy
            Record." This is an immutable audit trail, anchored on a public blockchain, that proves
            the technical safeguards were active for every data transfer.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Fingerprint className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">The Truth Layer for TIAs</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                By witnessing key lifecycle events and encryption status on-chain, organizations can
                provide regulators with independent, tamper-proof evidence that their 'supplementary
                measures' are not merely policy, but operational reality.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: Technical Sovereignty as the Final Safe Harbor",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal frameworks for transatlantic data flows will continue to be challenged and
            revised. Adequacy decisions are politically negotiated and legally fragile.
            Organizations that rely on these frameworks alone are operating on a fault line.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only permanent "Safe Harbor" is technical sovereignty. By moving the focus from
            legal contracts to cryptographic barriers, organizations can ensure that their data
            transfers are adequate by design, regardless of the shifting political landscape.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Secure Your Transatlantic Flows</h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Stop relying on paper shields. Implement sovereign key orchestration and achieve
                verifiable adequacy for your cross-border data.
              </p>
              <div className="flex justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Strategy Session</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/verify-hash">Explore Truth Layer</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Schrems II and the EU-U.S. Data Privacy Framework"
      tagline="A research-oriented analysis of the evolving requirements for transatlantic data flows and sovereign key orchestration."
      readTime="22 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          The legal landscape for transferring personal data from the EEA to the United States has
          been in a state of flux since the invalidation of the Privacy Shield in 2020. While the
          EU-U.S. Data Privacy Framework (DPF) provides a current legal basis for transfers, the
          fundamental requirement for "supplementary measures" established by Schrems II remain
          paramount. This paper analyzes the methodological requirements for Transfer Impact
          Assessments (TIAs), the technical standards for supplementary measures defined by the
          EDPB, and the role of Sovereign Key Orchestration in achieving legally defensible
          technical adequacy.
        </p>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research synthesizes CJEU judgments, EDPB recommendations, European Commission adequacy decisions, and NIST cryptographic standards to define a technical framework for compliant cross-border data transfers."
    />
  );
}
