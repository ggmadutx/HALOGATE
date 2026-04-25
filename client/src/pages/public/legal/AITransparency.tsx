import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowLeft,
  Brain,
  Shield,
  Database,
  Settings,
  CheckCircle2,
  XCircle,
  Eye,
  Lock,
  Zap,
  FileText,
  ToggleRight,
  Server,
  AlertTriangle,
} from "lucide-react";

const aiFeatures = [
  {
    name: "Policy Generation Assistant",
    status: "Optional",
    description: "AI-powered assistance for drafting compliance policies, privacy notices,",
    does: [
      "Suggests policy language based on selected framework (GDPR, ISO 27001, etc.)",
      "Fills in boilerplate sections with customizable templates",
      "Provides context-aware recommendations",
      "Adapts to your organization size and industry",
    ],
    doesNot: [
      "Provide legal advice or guarantee compliance",
      "Make binding decisions on your behalf",
      "Share your content with other customers",
      "Use your policies to train external models",
    ],
    models: "OpenAI GPT-4o, Anthropic Claude Sonnet 4.6",
    dataRetention: "Prompts/responses deleted within 30 days",
  },
  {
    name: "Compliance Gap Analysis",
    status: "Optional",
    description: "Automated analysis of your current controls against framework",
    does: [
      "Compares your documented controls against framework requirements",
      "Identifies potential gaps and missing controls",
      "Suggests remediation priorities based on risk",
      "Generates gap analysis reports",
    ],
    doesNot: [
      "Access your production systems or infrastructure",
      "Make changes to your environment",
      "Share findings with third parties",
      "Replace professional security assessments",
    ],
    models: "AWS Bedrock Claude Sonnet 4.6",
    dataRetention: "Analysis results stored in your tenant only",
  },
  {
    name: "Document Classification",
    status: "Automatic",
    description: "Automatically classifies uploaded documents by sensitivity level and",
    does: [
      "Detects PII, PHI, and sensitive data patterns",
      "Suggests appropriate data classification labels",
      "Identifies documents requiring special handling",
      "Helps maintain data inventory accuracy",
    ],
    doesNot: [
      "Send document contents to external services",
      "Store documents outside your configured region",
      "Override your manual classifications",
      "Process documents for non-compliance purposes",
    ],
    models: "Anthropic Claude (via AWS Bedrock), pattern-based detectors",
    dataRetention: "Processed locally, no external transmission",
  },
];

export default function AITransparency() {
  const breadcrumbs = [{ label: "Legal" }, { label: "AI Transparency" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Badge className="mb-6 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              {" "}
              Last Updated: April 2026
            </Badge>{" "}
            <div className="flex items-center gap-4 mb-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                asChild
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <h1 className="text-4xl font-bold text-[#E8EEF2] flex items-center gap-3">
                {" "}
                <Brain className="h-10 w-10 text-[#64FFDA]" /> AI Transparency Statement
              </h1>{" "}
            </div>{" "}
            <p className="text-xl text-[#A0B1C0] mb-8">
              {" "}
              Full disclosure of how we use artificial intelligence in the Halogate platform,
              including data practices, model training, and your controls.
            </p>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54] mb-8">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                  {" "}
                  <Shield className="h-5 w-5 text-[#64FFDA]" /> Our AI Principles
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-3">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    Transparency about AI usage and capabilities
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    Customer data never used to train third-party models without explicit opt-in
                    consent
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    Privacy-preserving techniques (differential privacy) for internal improvements
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    Opt-out available for all AI training data usage
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    Human oversight required for critical compliance decisions
                  </span>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <Zap className="h-6 w-6 text-[#64FFDA]" /> AI-Powered Features
            </h2>{" "}
            <div className="space-y-6 mb-12">
              {" "}
              {aiFeatures.map((feature, index) => (
                <Card key={index} className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-start justify-between">
                      {" "}
                      <CardTitle className="text-[#E8EEF2]">{feature.name}</CardTitle>{" "}
                      <Badge
                        className={
                          feature.status === "Optional"
                            ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                            : "bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30"
                        }
                      >
                        {" "}
                        {feature.status}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-[#A0B1C0]">{feature.description}</p>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid md:grid-cols-2 gap-6 mb-4">
                      {" "}
                      <div>
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-3 flex items-center gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA]" /> What it does:
                        </h4>{" "}
                        <ul className="space-y-2">
                          {" "}
                          {feature.does.map((item, i) => (
                            <li key={i} className="text-sm text-[#A0B1C0] flex items-start gap-2">
                              {" "}
                              <span className="text-[#64FFDA]">•</span> {item}
                            </li>
                          ))}
                        </ul>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-3 flex items-center gap-2">
                          {" "}
                          <XCircle className="h-4 w-4 text-red-400" /> What it does NOT do:
                        </h4>{" "}
                        <ul className="space-y-2">
                          {" "}
                          {feature.doesNot.map((item, i) => (
                            <li key={i} className="text-sm text-[#A0B1C0] flex items-start gap-2">
                              {" "}
                              <span className="text-red-400">•</span> {item}
                            </li>
                          ))}
                        </ul>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-[#2D3F54]">
                      {" "}
                      <div className="text-sm">
                        {" "}
                        <span className="text-[#64FFDA] font-medium">Models:</span>{" "}
                        <span className="text-[#A0B1C0] ml-2">{feature.models}</span>{" "}
                      </div>{" "}
                      <div className="text-sm">
                        {" "}
                        <span className="text-[#64FFDA] font-medium">Data Retention:</span>{" "}
                        <span className="text-[#A0B1C0] ml-2">{feature.dataRetention}</span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Accordion type="multiple" defaultValue={["data-usage"]} className="space-y-4">
              {" "}
              <AccordionItem
                value="data-usage"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Database className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">Data Usage & Training</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-[#E8EEF2] mb-2">
                        Your Data Is Not Used to Train External Models
                      </h4>{" "}
                      <p className="text-sm">
                        {" "}
                        We do not send your data to OpenAI, Anthropic, or any other provider for
                        model training. When we use these services, we use their API endpoints with
                        data processing agreements that prohibit training on customer data.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-[#E8EEF2] mb-2">
                        Internal Model Improvements
                      </h4>{" "}
                      <p className="text-sm">
                        {" "}
                        With your consent (opt-in), we may use aggregated, anonymized patterns to
                        improve our internal ML models. This uses differential privacy techniques to
                        ensure no individual customer data can be extracted.
                      </p>{" "}
                    </div>{" "}
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <AlertTriangle className="h-5 w-5 text-amber-400" />{" "}
                        <span className="font-medium text-amber-400">Important</span>{" "}
                      </div>{" "}
                      <p className="text-sm">
                        {" "}
                        You can opt out of all AI-assisted features at any time in Settings →
                        Privacy → AI Features. Opting out does not affect your access to core
                        platform functionality.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="controls"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <ToggleRight className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">Your Controls</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <div className="grid md:grid-cols-2 gap-4">
                    {" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">
                          Disable AI Features
                        </h4>{" "}
                        <p className="text-sm">
                          Turn off all AI-powered features platform-wide or per-feature.
                        </p>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">
                          Data Processing Opt-Out
                        </h4>{" "}
                        <p className="text-sm">
                          Opt out of any data being used for model improvement.
                        </p>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">Audit AI Actions</h4>{" "}
                        <p className="text-sm">
                          View complete logs of all AI-assisted actions in your account.
                        </p>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="bg-[#0D1117] border-[#2D3F54]">
                      {" "}
                      <CardContent className="p-4">
                        {" "}
                        <h4 className="font-medium text-[#E8EEF2] mb-2">Human Review Gates</h4>{" "}
                        <p className="text-sm">
                          Require human approval before AI suggestions are applied.
                        </p>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="technical"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Server className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">Technical Details</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-[#E8EEF2] mb-2">AI Service Providers</h4>{" "}
                      <ul className="space-y-2 text-sm">
                        {" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />{" "}
                          <span>
                            <strong>OpenAI</strong> - GPT-4o for policy generation and natural
                            language processing
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />{" "}
                          <span>
                            <strong>Anthropic</strong> - Claude Sonnet 4.6 for compliance analysis
                            and document review
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />{" "}
                          <span>
                            <strong>AWS Bedrock</strong> - Claude Sonnet 4.6 for gap analysis and
                            control mapping
                          </span>{" "}
                        </li>{" "}
                        <li className="flex items-start gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5" />{" "}
                          <span>
                            <strong>Pattern-based detectors</strong> - Rule-driven PII detection and
                            document classification
                          </span>{" "}
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-[#E8EEF2] mb-2">
                        Data Processing Agreements
                      </h4>{" "}
                      <p className="text-sm">
                        {" "}
                        All AI providers have signed Data Processing Agreements (DPAs) that
                        prohibit:
                      </p>{" "}
                      <ul className="mt-2 space-y-1 text-sm">
                        {" "}
                        <li>• Using customer data for model training</li>{" "}
                        <li>• Retaining data beyond the processing request</li>{" "}
                        <li>• Sharing data with third parties</li>{" "}
                        <li>• Human review of customer content without consent</li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
              <AccordionItem
                value="contact"
                className="bg-[#1A2332] border border-[#2D3F54] rounded-lg px-6"
              >
                {" "}
                <AccordionTrigger className="text-[#E8EEF2] hover:text-[#64FFDA] hover:no-underline py-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Eye className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <span className="font-semibold">Questions & Contact</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="text-[#A0B1C0] pb-6">
                  {" "}
                  <p className="mb-4">
                    {" "}
                    If you have questions about our AI practices or want to exercise your data
                    rights:
                  </p>{" "}
                  <Card className="bg-[#0D1117] border-[#2D3F54]">
                    {" "}
                    <CardContent className="p-4">
                      {" "}
                      <div className="font-medium text-[#E8EEF2] mb-2">
                        Halogate AI & Privacy Team
                      </div>{" "}
                      <p className="text-sm">
                        Email:{" "}
                        <a
                          href="mailto:privacy@halogate.io"
                          className="text-[#64FFDA] hover:underline"
                          data-testid="link-email-support"
                        >
                          privacy@halogate.io
                        </a>
                      </p>{" "}
                      <p className="text-sm mt-1">
                        Privacy:{" "}
                        <a
                          href="mailto:dpo@halogate.io"
                          className="text-[#64FFDA] hover:underline"
                          data-testid="link-email-privacy"
                        >
                          dpo@halogate.io
                        </a>
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
            </Accordion>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
