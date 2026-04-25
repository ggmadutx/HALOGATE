import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Shield,
  FileCheck,
  Globe,
  Scale,
  Building2,
  Landmark,
  ArrowRight,
  Check,
  Network,
  Fingerprint,
  FileText,
  AlertTriangle,
} from "lucide-react";

const frameworks = [
  {
    category: "Blockchain & Crypto",
    items: [
      { name: "MiCA", description: "EU Markets in Crypto-Assets Regulation", controls: 68 },
      { name: "DORA", description: "Digital Operational Resilience Act", controls: 45 },
      { name: "GENIUS Act", description: "US Stablecoin Framework", controls: 68 },
      { name: "Travel Rule", description: "FATF Recommendation 16", controls: 32 },
      { name: "VASP", description: "Virtual Asset Service Provider licensing", controls: 48 },
    ],
  },
  {
    category: "Privacy & Data Protection",
    items: [
      { name: "GDPR", description: "EU General Data Protection Regulation", controls: 153 },
      { name: "CCPA/CPRA", description: "California Privacy Rights Act", controls: 89 },
      { name: "HIPAA", description: "US Health Information Privacy", controls: 76 },
      { name: "LGPD", description: "Brazilian Data Protection Law", controls: 64 },
      { name: "PDPA", description: "Singapore Personal Data Protection", controls: 52 },
    ],
  },
  {
    category: "Security & Operations",
    items: [
      { name: "SOC 2", description: "Trust Services Criteria", controls: 146 },
      { name: "ISO 27001", description: "Information Security Management", controls: 133 },
      { name: "ISO 27701", description: "Privacy Information Management", controls: 82 },
      { name: "NIST CSF", description: "Cybersecurity Framework", controls: 157 },
      { name: "PCI DSS", description: "Payment Card Industry Standard", controls: 146 },
    ],
  },
];

const capabilities = [
  {
    icon: Network,
    title: "Chain Evidence Mesh",
    description: "Cryptographic proof collection",
  },
  {
    icon: Fingerprint,
    title: "Crypto-Shredding",
    description: "GDPR-compliant data deletion with verifiable cryptographic key destruction",
  },
  {
    icon: FileText,
    title: "Automated DSAR",
    description: "End-to-end Data Subject Access Request automation with jurisdiction",
  },
  {
    icon: AlertTriangle,
    title: "Breach Management",
    description: "72-hour notification workflows with automated authority reporting",
  },
  {
    icon: Scale,
    title: "Conflict Resolution",
    description: "AI-powered detection and resolution of overlapping regulatory requirements",
  },
  {
    icon: FileCheck,
    title: "Audit Readiness",
    description: "Pre-built audit packages with evidence chains for 65+",
  },
];

export default function CompliancePublic() {
  return (
    <PublicLayout>
      {" "}
      {/* Hero */}
      <section className="py-24 px-6">
        {" "}
        <div className="max-w-6xl mx-auto text-center">
          {" "}
          <Badge
            variant="outline"
            className="mb-6 border-teal-500/30 text-teal-600 dark:text-teal-400"
          >
            {" "}
            <Shield className="w-3 h-3 mr-1" /> 65+ Regulatory Frameworks
          </Badge>{" "}
          <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            {" "}
            Compliance coverage for
            <span className="bg-gradient-to-r from-teal-500 to-teal-400 bg-clip-text text-transparent">
              {" "}
              every jurisdiction
            </span>{" "}
          </h1>{" "}
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-10">
            {" "}
            From GDPR to MiCA, SOC 2 to GENIUS Act—Halogate provides 2,000+ pre-built controls and
            automated workflows for global regulatory compliance.
          </p>{" "}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {" "}
            <Button
              size="lg"
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 h-12 px-8 text-base text-white"
              data-testid="button-schedule-review"
              asChild
            >
              <Link href="/request-demo">
                {" "}
                Schedule Compliance Review
                <ArrowRight className="w-5 h-5 ml-2" />{" "}
              </Link>
            </Button>{" "}
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-8 text-base border-gray-300 dark:border-white/20 hover:bg-gray-100 dark:hover:bg-white/5"
              data-testid="button-explore-demos"
              asChild
            >
              <Link href="/demos"> Explore Live Demos</Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Framework Coverage */}
      <section className="py-20 px-6 bg-gray-50/50 dark:bg-white/[0.02] border-y border-gray-200 dark:border-white/5">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <div className="text-center mb-16">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Framework coverage</h2>{" "}
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              {" "}
              Pre-built control libraries and automated workflows for traditional and
              blockchain-specific regulations
            </p>{" "}
          </div>{" "}
          <div className="grid lg:grid-cols-3 gap-8">
            {" "}
            {frameworks.map((category) => (
              <div key={category.category} className="space-y-4">
                {" "}
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  {" "}
                  {category.category === "Blockchain & Crypto" && (
                    <Network className="w-5 h-5 text-teal-500" />
                  )}
                  {category.category === "Privacy & Data Protection" && (
                    <Shield className="w-5 h-5 text-teal-500" />
                  )}
                  {category.category === "Security & Operations" && (
                    <FileCheck className="w-5 h-5 text-teal-500" />
                  )}
                  {category.category}
                </h3>{" "}
                <div className="space-y-3">
                  {" "}
                  {category.items.map((item) => (
                    <Card
                      key={item.name}
                      className="bg-white dark:bg-white/[0.02] border-gray-200 dark:border-white/5 hover:border-teal-500/30 transition-colors"
                    >
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <div className="flex items-center justify-between mb-1">
                          {" "}
                          <span className="font-semibold">{item.name}</span>{" "}
                          <Badge variant="secondary" className="text-xs">
                            {" "}
                            {item.controls} controls
                          </Badge>{" "}
                        </div>{" "}
                        <p className="text-sm text-gray-600 dark:text-gray-500">
                          {item.description}
                        </p>{" "}
                      </CardContent>{" "}
                    </Card>
                  ))}
                </div>{" "}
              </div>
            ))}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Capabilities */}
      <section className="py-20 px-6">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <div className="text-center mb-16">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Built for blockchain compliance
            </h2>{" "}
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              {" "}
              Purpose-built capabilities for the unique challenges of Web3 and crypto compliance
            </p>{" "}
          </div>{" "}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {" "}
            {capabilities.map((capability) => {
              const Icon = capability.icon;
              return (
                <Card
                  key={capability.title}
                  className="bg-gray-50 dark:bg-white/[0.02] border-gray-200 dark:border-white/5 hover:border-teal-500/30 transition-colors"
                >
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-4">
                      {" "}
                      <Icon className="w-6 h-6 text-teal-500" />{" "}
                    </div>{" "}
                    <h3 className="text-lg font-semibold mb-2">{capability.title}</h3>{" "}
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      {capability.description}
                    </p>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Industries */}
      <section className="py-20 px-6 bg-gray-50/50 dark:bg-white/[0.02] border-y border-gray-200 dark:border-white/5">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <div className="text-center mb-16">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Compliance by industry</h2>{" "}
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              {" "}
              Tailored compliance programs for your specific regulatory requirements
            </p>{" "}
          </div>{" "}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {" "}
            {[
              { icon: Network, name: "Crypto Exchanges", regulations: "MiCA, VASP, Travel Rule" },
              { icon: Globe, name: "DeFi Protocols", regulations: "GENIUS Act, DORA, SOC 2" },
              { icon: Landmark, name: "Banks & Fintechs", regulations: "PCI DSS, SOX, ISO 27001" },
              { icon: Building2, name: "Enterprises", regulations: "GDPR, SOC 2, ISO 27001" },
            ].map((industry) => {
              const Icon = industry.icon;
              return (
                <Card
                  key={industry.name}
                  className="bg-white dark:bg-white/[0.02] border-gray-200 dark:border-white/5 text-center"
                >
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-teal-600/20 to-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto mb-4">
                      {" "}
                      <Icon className="w-7 h-7 text-teal-500" />{" "}
                    </div>{" "}
                    <h3 className="font-semibold mb-2">{industry.name}</h3>{" "}
                    <p className="text-sm text-gray-600 dark:text-gray-500">
                      {industry.regulations}
                    </p>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* CTA */}
      <section className="py-24 px-6">
        {" "}
        <div className="max-w-4xl mx-auto text-center">
          {" "}
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {" "}
            Ready to simplify your compliance?
          </h2>{" "}
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-10 max-w-2xl mx-auto">
            {" "}
            Get a personalized compliance roadmap Our team will assess your regulatory requirements
            and recommend the right frameworks.
          </p>{" "}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {" "}
            <Button
              size="lg"
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 h-14 px-10 text-lg text-white"
              data-testid="button-request-assessment"
              asChild
            >
              <Link href="/request-demo">
                {" "}
                Request Compliance Assessment
                <ArrowRight className="w-5 h-5 ml-2" />{" "}
              </Link>
            </Button>{" "}
            <Button
              size="lg"
              variant="outline"
              className="h-14 px-10 text-lg border-gray-300 dark:border-white/20 hover:bg-gray-100 dark:hover:bg-white/5"
              data-testid="button-view-pricing"
              asChild
            >
              <Link href="/pricing"> View Pricing</Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
    </PublicLayout>
  );
}
