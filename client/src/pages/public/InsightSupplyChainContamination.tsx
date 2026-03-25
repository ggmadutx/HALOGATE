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
  Network,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Search,
  CheckCircle2,
  FileWarning,
  Scale,
  Zap,
  Target,
  Globe
} from "lucide-react";

export default function InsightSupplyChainContamination() {
  useEffect(() => {
    document.title = "Supply Chain Contamination: 4th-Party Vendor Risk | Halogate Research";
    const descriptionContent = "You vetted your vendor. Did you vet their vendors? Learn how 4th-party breaches become your problem and how DORA, GDPR, and the SEC are changing the rules for supply chain risk management.";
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
        { label: "Supply Chain Contamination" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-supply-chain">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 15 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Supply Chain Contamination: How Your 4th-Party Vendor's Breach Becomes Your Problem
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              You vetted your vendor. Did you vet their vendors? The SolarWinds attack reached 18,000 organizations through one trusted supplier.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Trust is not transitive, but risk is."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The modern enterprise relies on a complex web of SaaS providers, cloud infrastructure, and outsourced services. While 3rd-party risk management (TPRM) is a well-established discipline, the threat of 4th-party risk—the vendors of your vendors—remains a massive blind spot for most organizations. A breach at a sub-processor can be just as damaging as one at a primary vendor, often with less visibility and control.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper examines the anatomy of supply chain attacks, using the SolarWinds case study as a primary example. We analyze the regulatory landscape, including DORA's third-party ICT risk requirements and the GDPR's processor liability chain. Finally, we provide a framework for mapping 4th-party exposure and implementing cryptographic supply chain verification to move from "blind trust" to verifiable security.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Supply Chain Risk</Badge>
                <Badge variant="secondary">4th-Party Vendor</Badge>
                <Badge variant="secondary">DORA</Badge>
                <Badge variant="secondary">GDPR Processor Liability</Badge>
                <Badge variant="secondary">SolarWinds</Badge>
                <Badge variant="secondary">Cryptographic Verification</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Network className="h-7 w-7 text-teal-500" /> 1. The 4th-Party Risk Blind Spot
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Most organizations have a rigorous process for vetting their direct vendors. However, that vetting process rarely extends to the sub-processors that those vendors use to deliver their services.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-red-500" /> Indirect Exposure
                  </h3>
                  <p className="text-sm text-gray-600">If your cloud storage provider uses a third-party encryption library that has a vulnerability, your data is at risk even though you have no direct relationship with that library's developer.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" /> Trust Chain Failure
                  </h3>
                  <p className="text-sm text-gray-600">The SolarWinds attack demonstrated that a single point of failure in the software supply chain can compromise thousands of downstream organizations that trust the supplier's signed updates.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Globe className="h-7 w-7 text-blue-500" /> 2. Regulatory Landscape
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Regulators are now explicitly holding organizations accountable for the security of their entire supply chain:
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-teal-500 mt-1 shrink-0" />
                <span><strong>DORA (EU):</strong> Financial entities must manage "ICT third-party risk," which includes the entire chain of providers. Significant sub-outsourcing must be documented and controlled.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-teal-500 mt-1 shrink-0" />
                <span><strong>GDPR Article 28:</strong> Processors cannot engage sub-processors without the prior written consent of the controller. The same data protection obligations must be imposed on the sub-processor.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-teal-500 mt-1 shrink-0" />
                <span><strong>SEC Cyber Rules:</strong> Organizations are now required to disclose material cyber incidents, including those that occur on 3rd-party (and 4th-party) systems if they impact the registrant.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Search className="h-7 w-7 text-purple-500" /> 3. Mapping Your Exposure
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              How do you start managing risk you can't see? A defensible supply chain strategy requires visibility:
            </p>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Sub-Processor Registries</p>
                <p className="text-sm text-gray-600">Maintain a live, verified registry of all sub-processors used by your primary vendors. Use Halogate to automate the verification of these registries against vendor disclosures.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Dependency Mapping</p>
                <p className="text-sm text-gray-600">Identify "concentration risk"—where multiple 3rd-party vendors all rely on the same 4th-party (e.g., the same cloud region or the same identity provider).</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Zap className="h-7 w-7 text-indigo-500" /> 4. Cryptographic Verification
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The only way to move beyond "blind trust" in vendor spreadsheets is through cryptographic proof:
            </p>
            <div className="p-6 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-indigo-500" /> Verifiable SBOMs
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                Software Bill of Materials (SBOMs) should be cryptographically signed and anchored to a public blockchain. This allows an organization to verify the provenance of every component in their software supply chain, ensuring that what was built is what was deployed.
              </p>
              <p className="text-sm text-gray-600 italic border-l-2 border-indigo-500/30 pl-4">
                "Verified SBOM for [Vendor A Product]. 4th-party libraries [B, C, D] signed by [Authorized Signer]. Anchor Hash: [hash]."
              </p>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Is Your Supply Chain Contaminated?</h2>
              <p className="text-xl mb-8 opacity-90">
                Move from "blind trust" to cryptographic verification with Halogate's supply chain risk framework.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-supply-chain">
                    Verify Supply Chain Proof
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Network className="h-6 w-6 text-gray-400" />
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
