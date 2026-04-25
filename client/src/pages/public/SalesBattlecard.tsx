import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  Zap,
  Eye,
  Key,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  Download,
  Copy,
  Target,
  TrendingUp,
  Users,
  Building2,
  AlertTriangle,
  Lock,
  Cpu,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { BRIDGE_CORRIDORS } from "@/lib/crossBorderEngine";

const competitiveFeatures = [
  {
    feature: "Data Encryption",
    legacyGiants: "Shared/Global Keys",
    halogate: "Dedicated Per-Tenant CMK",
    whyItMatters: "Prevents cross-tenant data leaks",
    advantage: true,
  },
  {
    feature: "Data Deletion",
    legacyGiants: '"Marked as deleted"',
    halogate: "Crypto-Shredding",
    whyItMatters: "Deleting the key makes data vanish forever",
    advantage: true,
  },
  {
    feature: "Compliance Certs",
    legacyGiants: 'Generic "Cloud" certs',
    halogate: "Architecture-Specific Evidence",
    whyItMatters: "Auditors see YOUR isolation, not theirs",
    advantage: true,
  },
  {
    feature: "Incident Response",
    legacyGiants: "Generic email (if any)",
    halogate: "Status Webhook + Post-Incident Review",
    whyItMatters: "Real-time transparency builds trust",
    advantage: true,
  },
  {
    feature: "Feature Updates",
    legacyGiants: "Quarterly release cycles",
    halogate: "Continuous deployment",
    whyItMatters: "Bugs fixed in days, not quarters",
    advantage: true,
  },
  {
    feature: "Tenant Monitoring",
    legacyGiants: "System-wide averages",
    halogate: "Per-tenant health pulse",
    whyItMatters: "See YOUR experience, not aggregate metrics",
    advantage: true,
  },
  {
    feature: "Support Model",
    legacyGiants: "Ticket queue (3-5 day SLA)",
    halogate: "Direct team access",
    whyItMatters: "Talk to people who know the product, not script readers",
    advantage: true,
  },
  {
    feature: "Pricing",
    legacyGiants: "$50K+ annual minimum",
    halogate: "Usage-based, starts at $649/mo",
    whyItMatters: "Significant cost reduction potential",
    advantage: true,
  },
];

const caspObjectionHandlers = [
  {
    objection: "\"We're a digital asset company — compliance doesn't fully apply to us yet.\"",
    response:
      "This is the most expensive misconception in the digital asset space right now. MiCA full enforcement began December 30, 2024 — any CASP serving EU customers needs authorization now. FATF Travel Rule is enforced in 50+ jurisdictions. NDPA applies to any Nigerian VASP processing personal data. The 'not yet' window is closed. Halogate is the only platform built for digital asset compliance across all three major corridors.",
    icon: Shield,
  },
  {
    objection: '"We\'ll just use a law firm for our licensing application."',
    response:
      "A law firm will help you file the application. What happens after? Regulators expect continuous evidence of ongoing compliance — not a one-time document submission. Your CASP authorization can be revoked if you cannot demonstrate sustained compliance. Halogate is the compliance program that keeps you authorized after the law firm finishes the paperwork.",
    icon: Building2,
  },
  {
    objection: '"The MiCA transitional period means we have more time."',
    response:
      "The transitional period allows you to continue operating while preparing your application — it does not exempt you from compliance requirements. Regulators in several member states are actively reviewing transitional-period operators now. The firms building their compliance program during this window are the ones that will get authorized. Treat it as runway, not amnesty.",
    icon: Clock,
  },
  {
    objection: '"What does the regulator actually want to see? We\'re not sure what to build."',
    response:
      "That's exactly what Halogate answers. The 'Path to License' workflow tells you precisely which controls to build, which documents to prepare, and what your readiness score is against the specific regulator you're targeting — FSCA, NDPC, ESMA, FinCEN. You don't need to guess. You need a system that tells you when you're ready to file.",
    icon: Target,
  },
];

const objectionHandlers = [
  {
    objection: '"You\'re too small. What if you go out of business?"',
    response:
      "Our architecture is designed for portability. Every tenant's data is encrypted with their own key. If needed, we can export your entire dataset with a single command. Unlike giants where your data is tangled in a shared database, your data is cleanly isolated and always yours.",
    icon: Building2,
  },
  {
    objection: '"The big players have more features."',
    response:
      "They also have more legacy debt. Our platform targets high automation through modern architecture. We focus on the 20% of features that solve 80% of compliance needs, executed flawlessly without the technical debt of legacy systems.",
    icon: Cpu,
  },
  {
    objection: '"My auditor has never heard of you."',
    response:
      "Show them our architecture diagram. Per-tenant KMS, cryptographic isolation, continuous monitoring. They'll recognize enterprise-grade security regardless of brand name. We provide audit-ready evidence packages.",
    icon: Shield,
  },
  {
    objection: '"What about 24/7 support?"',
    response:
      "Our reseller partners provide Tier 1 support. For platform-level issues, you get direct access to the team - not a ticket queue. We prioritize by impact and respond within business hours. Small team means no bureaucracy, faster decisions, and people who actually know the product.",
    icon: Clock,
  },
  {
    objection: '"We need SOC 2 / ISO 27001 certification."',
    response:
      "Our platform is architected to meet SOC 2 Type II and ISO 27001 requirements. We can provide auditors with detailed architecture documentation showing HOW your data is protected at the infrastructure level, with evidence packages that demonstrate control effectiveness.",
    icon: CheckCircle2,
  },
];

const meshSellingPoints = [
  {
    title: "The Africa-EU-US Mesh",
    hook: "The Market Wedge",
    pitch: `No one else maps compliance across Africa, Europe, and the US simultaneously. A Lagos exchange expanding to Frankfurt? We show exactly which controls transfer (70% for Nigeria-EU) and close the gaps in weeks, not months. ${BRIDGE_CORRIDORS.length} corridors, 3 continents, one platform.`,
    icon: Target,
    color: "text-primary",
  },
  {
    title: "Corridor Intelligence",
    hook: "Replace $50K Consulting",
    pitch:
      "Each corridor comes pre-mapped: shared controls, critical gaps, regulatory citations, estimated timelines. A Mauritius VAITOS-licensed firm entering the EU? 82% of their controls already transfer. We quantify the delta so prospects see exact value on day one.",
    icon: TrendingUp,
    color: "text-emerald-500",
  },
  {
    title: "Bridge, Don't Rebuild",
    hook: "Speed to Market",
    pitch:
      "Your prospect already has compliance work from their home jurisdiction. Show them how much transfers: POPIA to GDPR is 75% reusable. NDPA to GDPR is 70%. They're not starting from scratch — they're bridging. That's the pitch.",
    icon: Zap,
    color: "text-amber-500",
  },
  {
    title: "Daily Mesh Health",
    hook: "Sticky Retention",
    pitch:
      "Customers don't just set up corridors — they monitor them daily. Regulation changes, evidence expires, controls drift. The Mesh Health dashboard catches it before auditors do. That's why they don't churn.",
    icon: Shield,
    color: "text-blue-500",
  },
];

const corridorDemoPoints = [
  {
    corridor: "Nigeria → EU",
    overlap: "70%",
    timeline: "10 weeks",
    hook: "NDPA transfers 70% to GDPR. AI Act classification is the critical build. Show the gap chart — it sells itself.",
  },
  {
    corridor: "South Africa → EU",
    overlap: "75%",
    timeline: "12 weeks",
    hook: "POPIA was modeled on GDPR. Show prospects their existing Information Officer role maps directly to EU DPO. MiCA CASP licensing is the delta.",
  },
  {
    corridor: "Mauritius → EU",
    overlap: "82%",
    timeline: "8 weeks",
    hook: "Highest overlap corridor. GDPR adequacy + VAITOS alignment = fastest path to EU. Ideal for regulated funds and exchanges.",
  },
  {
    corridor: "US → EU (MiCA)",
    overlap: "60%",
    timeline: "16 weeks",
    hook: "Security/encryption transfers fully (NIST exceeds EU minimums). The gap: DORA resilience testing and data minimization philosophy.",
  },
  {
    corridor: "Nigeria → US",
    overlap: "45%",
    timeline: "20 weeks",
    hook: "Hardest corridor. FinCEN MSB + state MTLs + SEC/CFTC classification. This is where consulting firms charge $200K. We do it for $649/mo.",
  },
  {
    corridor: "EU → US",
    overlap: "55%",
    timeline: "18 weeks",
    hook: "MiCA passport doesn't transfer. Show the federal/state licensing split — it's eye-opening for EU firms expecting reciprocity.",
  },
];

const keyDifferentiators = [
  {
    title: "Cryptographic Isolation",
    hook: "The Security Gap",
    pitch:
      "We provide every single customer with their own dedicated, Hardware-Security-Module (HSM) backed encryption key. Even we cannot see your data without your specific tenant key being active. We don't just 'separate' your data; we mathematically lock it away from everyone else.",
    icon: Key,
    color: "text-primary",
  },
  {
    title: "Continuous Resilience",
    hook: "The Agility Factor",
    pitch:
      "Our platform is built on a modern, automated 'Pulse' architecture. We monitor health at the tenant level. While giants look at 'system averages,' we see YOUR specific experience. We patch and evolve in days, not quarters.",
    icon: RefreshCw,
    color: "text-green-500",
  },
  {
    title: "Radical Transparency",
    hook: "Trust & Transparency",
    pitch:
      "Our Reseller partners have a direct 'Status Webhook' into our core. You get real-time status updates and post-incident reviews for significant events. You aren't just a tenant; you are a partner in a resilient ecosystem.",
    icon: Eye,
    color: "text-blue-500",
  },
  {
    title: "True Data Erasure",
    hook: "Crypto-Shredding",
    pitch:
      "When a customer requests data deletion, we don't just 'mark' records. We destroy the encryption key. The data becomes mathematically unrecoverable. GDPR's 'right to erasure' isn't a checkbox for us—it's cryptographically enforced.",
    icon: Trash2,
    color: "text-red-500",
  },
];

const roiCalculation = {
  legacyAnnual: 60000,
  halogateAnnual: 29988,
  savings: 30012,
  savingsPercent: 50,
  additionalBenefits: [
    "No hidden professional services fees",
    "No per-seat licensing escalators",
    "Free API access (others charge extra)",
    "Included RCA reports ($5K value each)",
  ],
};

export default function SalesBattlecard() {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Text copied to clipboard" });
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const response = await fetch("/api/partner/battlecard/export-pdf", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "halogate-sales-battlecard.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({ title: "Download Ready", description: "Sales battlecard PDF has been downloaded." });
    } catch (err) {
      toast({
        title: "Export Failed",
        description: "Could not generate the PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            asChild
            data-testid="button-back"
            aria-label="Go back"
          >
            <Link href="/partners/portal">
              {" "}
              <ArrowLeft className="h-5 w-5" />{" "}
            </Link>
          </Button>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-battlecard-title">
              {" "}
              Sales Battlecard
            </h1>{" "}
            <p className="text-muted-foreground">
              Competitive positioning guide for reseller partners
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <Button
          variant="outline"
          onClick={handleExportPdf}
          disabled={isExporting}
          data-testid="button-download-pdf"
        >
          {" "}
          <Download className="h-4 w-4 mr-2" /> {isExporting ? "Exporting..." : "Export as PDF"}
        </Button>{" "}
      </div>{" "}
      <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Target className="h-5 w-5 text-primary" /> Value Proposition Summary
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-lg">
            {" "}
            <span className="font-semibold">Halogate</span> is the{" "}
            <span className="text-primary font-semibold">
              compliance operating system for digital asset service providers
            </span>{" "}
            expanding across jurisdictions. We map regulatory requirements across{" "}
            <span className="text-primary font-semibold">
              Africa, the EU, and the US simultaneously
            </span>{" "}
            — {BRIDGE_CORRIDORS.length} corridors, pre-mapped controls, and critical gaps
            quantified. Your prospects see{" "}
            <span className="text-green-500 font-semibold">
              exactly what transfers and what needs to be built
            </span>
            , replacing $50–200K consulting engagements with a $649/mo platform.
          </p>{" "}
        </CardContent>{" "}
      </Card>
      <Tabs defaultValue="mesh-story" className="space-y-4">
        {" "}
        <TabsList className="flex-wrap">
          {" "}
          <TabsTrigger value="mesh-story" data-testid="tab-mesh-story">
            {" "}
            Mesh Story
          </TabsTrigger>{" "}
          <TabsTrigger value="us-market" data-testid="tab-us-market">
            {" "}
            US Market
          </TabsTrigger>{" "}
          <TabsTrigger value="casp-market" data-testid="tab-casp-market">
            {" "}
            CASP Market
          </TabsTrigger>{" "}
          <TabsTrigger value="corridor-demos" data-testid="tab-corridor-demos">
            {" "}
            Corridor Demos
          </TabsTrigger>{" "}
          <TabsTrigger value="differentiators" data-testid="tab-differentiators">
            {" "}
            Key Differentiators
          </TabsTrigger>{" "}
          <TabsTrigger value="comparison" data-testid="tab-comparison">
            {" "}
            Feature Comparison
          </TabsTrigger>{" "}
          <TabsTrigger value="objections" data-testid="tab-objections">
            {" "}
            Objection Handling
          </TabsTrigger>{" "}
          <TabsTrigger value="roi" data-testid="tab-roi">
            {" "}
            ROI Calculator
          </TabsTrigger>{" "}
        </TabsList>
        <TabsContent value="us-market" className="space-y-4">
          <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" /> Primary ICP: The US Fintech or Crypto
                Company
              </CardTitle>
              <CardDescription>
                SOC 2 / ISO 27001 / HIPAA certification is the door-opener — cross-border expansion
                is the long-term upsell
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground text-base">
                "A US fintech or crypto company that can't close enterprise deals without SOC 2 Type
                II. Today: spreadsheets, a part-time compliance hire, and a $30K consultant quote
                for a readiness assessment. Halogate replaces all of it for $649/mo — and when
                they're ready to expand to the EU, the cross-border infrastructure is already
                built."
              </blockquote>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg border bg-red-500/5 border-red-500/20">
                  <p className="font-semibold text-sm text-red-600 dark:text-red-400 mb-2">
                    Their Status Quo
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Losing enterprise deals without SOC 2</li>
                    <li>• Manual spreadsheet control tracking</li>
                    <li>• $1,500–3,000/mo for Vanta or Drata</li>
                    <li>• No cross-border plan when they scale</li>
                    <li>• Zero blockchain-anchored evidence</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg border bg-amber-500/5 border-amber-500/20">
                  <p className="font-semibold text-sm text-amber-600 dark:text-amber-400 mb-2">
                    Their Urgent Problem
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Enterprise customer security questionnaires</li>
                    <li>• FinCEN MSB registration + state MTLs</li>
                    <li>• SEC/CFTC classification uncertainty</li>
                    <li>• FATF Travel Rule if they're a VASP</li>
                    <li>• HIPAA if any health data is processed</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg border bg-green-500/5 border-green-500/20">
                  <p className="font-semibold text-sm text-green-600 dark:text-green-400 mb-2">
                    What Halogate Provides
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• SOC 2 / ISO 27001 / HIPAA readiness path</li>
                    <li>• 50-state MTL tracker, auto-seeded</li>
                    <li>• Bitcoin-anchored, auditor-ready evidence</li>
                    <li>• SEC/CFTC self-assessment (Howey analysis)</li>
                    <li>• Cross-border corridors when they expand</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" /> Halogate vs Vanta / Drata — The US
                Pitch
              </CardTitle>
              <CardDescription>
                Why US companies choose Halogate over the established incumbents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dimension</TableHead>
                    <TableHead>Vanta / Drata</TableHead>
                    <TableHead>Halogate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    {
                      dim: "Price",
                      them: "$1,500–3,000/mo (+ onboarding fees)",
                      us: "$649/mo, no setup fee",
                    },
                    {
                      dim: "Evidence Integrity",
                      them: "Mutable — can be edited post-collection",
                      us: "Bitcoin-anchored, tamper-evident, immutable",
                    },
                    {
                      dim: "Cross-Border",
                      them: "US/EU only — no Africa corridor intelligence",
                      us: "11 corridors: Africa → EU → US, pre-mapped",
                    },
                    {
                      dim: "Crypto / Digital Asset",
                      them: "Generic IT security controls",
                      us: "FinCEN, FATF Travel Rule, SEC/CFTC, MTL tracker built-in",
                    },
                    {
                      dim: "SOC 2 Pathway",
                      them: "Automated control monitoring",
                      us: "Automated monitoring + blockchain proof + gap remediation",
                    },
                    {
                      dim: "ISO 27001",
                      them: "Supported",
                      us: "Supported + Africa-EU corridor alignment included",
                    },
                    {
                      dim: "HIPAA",
                      them: "Supported",
                      us: "Supported + encryption-at-rest audit evidence",
                    },
                  ].map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{row.dim}</TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                          {row.them}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                          <span className="font-medium">{row.us}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> US Prospect Objection Handlers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  objection: '"We already looked at Vanta — it does what we need."',
                  response:
                    "Vanta automates control monitoring. Halogate does that and anchors every piece of evidence to the Bitcoin blockchain — it's mathematically impossible to alter retroactively. When your SOC 2 auditor asks about evidence integrity, show them the blockchain proof. Also: we're 50–70% cheaper, and when you expand to the EU or Africa, the cross-border infrastructure is already built into your subscription.",
                },
                {
                  objection: '"Our enterprise customer just needs SOC 2 — that\'s it."',
                  response:
                    "SOC 2 is the door opener. It's also the first of three certifications most growing companies need in 24 months: SOC 2, then ISO 27001 when they get European customers, then HIPAA if they touch health data. Halogate is the only platform where all three run on the same evidence trail — so you're not starting over for each certification.",
                },
                {
                  objection: '"We\'re a crypto company — does compliance really apply to us?"',
                  response:
                    "Yes, and the window to prepare is shorter than most founders think. FinCEN MSB registration applies to any US VASP transmitting value. State MTLs are required in most states for digital asset businesses. SEC/CFTC is actively pursuing enforcement. FATF Travel Rule applies if you process crypto transfers over $3,000. And if you ever want to serve EU customers, MiCA authorization is now mandatory. Halogate maps all of it.",
                },
                {
                  objection: '"Can\'t we just hire a consultant for our SOC 2?"',
                  response:
                    "A consultant tells you what to fix. They don't collect the evidence, monitor your controls daily, or generate the auditor package. After the engagement ends, you're back to spreadsheets. Halogate is the compliance program that runs continuously — evidence collects automatically, controls are monitored in real-time, and when your auditor arrives, the package is ready.",
                },
              ].map((handler, index) => (
                <div key={index} className="group rounded-lg border p-4 space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-md bg-red-500/10 shrink-0">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    </div>
                    <p className="text-sm font-medium text-red-600 dark:text-red-400">
                      {handler.objection}
                    </p>
                  </div>
                  <div className="flex items-start gap-3 pl-2">
                    <div className="p-2 rounded-md bg-green-500/10 shrink-0">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">{handler.response}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => copyToClipboard(handler.response)}
                      >
                        <Copy className="h-3 w-3 mr-1" /> Copy
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-green-500/30 bg-green-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" /> The US Closing Question
              </CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="border-l-4 border-green-500 pl-4 italic text-muted-foreground">
                "Ask your prospect: 'The next time a Fortune 500 procurement team asks for your SOC
                2 evidence package — how long does it take you to generate it right now?' If they
                say 'days' or 'we'd need to pull it together,' you've found the gap. Halogate
                generates that package in minutes, with Bitcoin-anchored proof no auditor can
                challenge."
              </blockquote>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() =>
                  copyToClipboard(
                    "Ask your prospect: 'The next time a Fortune 500 procurement team asks for your SOC 2 evidence package — how long does it take you to generate it right now?' If they say days or we need to pull it together, you have found the gap. Halogate generates that package in minutes, with Bitcoin-anchored proof no auditor can challenge.",
                  )
                }
              >
                <Copy className="h-4 w-4 mr-2" /> Copy US Closing Move
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="mesh-story" className="space-y-4">
          <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="h-5 w-5 text-primary" /> The Mesh Pitch (30-Second Version)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground text-base">
                "Your prospect operates in Lagos and wants to expand to the EU. Today, they'd hire a
                consulting firm for $50-200K to figure out what applies. We show them in 30 seconds:
                70% of their Nigeria compliance transfers directly. Here are the 3 critical gaps,
                here's the 10-week timeline. No other platform does this."
              </blockquote>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() =>
                  copyToClipboard(
                    "Your prospect operates in Lagos and wants to expand to the EU. Today, they'd hire a consulting firm for $50-200K to figure out what applies. We show them in 30 seconds: 70% of their Nigeria compliance transfers directly. Here are the 3 critical gaps, here's the 10-week timeline. No other platform does this.",
                  )
                }
              >
                {" "}
                <Copy className="h-4 w-4 mr-2" /> Copy 30-Second Pitch
              </Button>
            </CardContent>
          </Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meshSellingPoints.map((point, index) => {
              const Icon = point.icon;
              return (
                <Card key={index} className="group hover-elevate">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="mb-2">
                        {point.hook}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(point.pitch)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {" "}
                        <Copy className="h-4 w-4" />{" "}
                      </Button>
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${point.color}`} /> {point.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground italic">"{point.pitch}"</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" /> Demo Flow: The Corridor Walk-Through
              </CardTitle>
              <CardDescription>
                Walk the prospect through their specific corridor. This is the "aha moment."
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg bg-muted/50 p-4 space-y-2">
                <p className="text-sm font-medium">Step 1: "Where do you operate today?"</p>
                <p className="text-xs text-muted-foreground">
                  Let them pick Nigeria, Kenya, South Africa, etc. Show their frameworks.
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4 space-y-2">
                <p className="text-sm font-medium">Step 2: "Where are you expanding?"</p>
                <p className="text-xs text-muted-foreground">
                  Select EU, US, or both. Watch the corridor map light up.
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4 space-y-2">
                <p className="text-sm font-medium">
                  Step 3: "Here's what transfers. Here's what doesn't."
                </p>
                <p className="text-xs text-muted-foreground">
                  Show the overlap percentage, shared controls, and critical gaps. This is the money
                  slide.
                </p>
              </div>
              <div className="rounded-lg bg-primary/5 border-primary/20 border p-4 space-y-2">
                <p className="text-sm font-medium text-primary">
                  Step 4: "Here's your timeline and cost."
                </p>
                <p className="text-xs text-muted-foreground">
                  Show estimated weeks and compare to consulting engagement timeline (6-12 months
                  vs. 8-20 weeks).
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="casp-market" className="space-y-4">
          <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" /> Primary ICP: The African CASP
              </CardTitle>
              <CardDescription>
                The digital asset service provider seeking licensing and cross-border expansion —
                this is your primary prospect
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground text-base">
                "A Lagos or Johannesburg exchange processing digital assets, wanting MiCA CASP
                authorization to serve EU clients. Today: spreadsheets, a junior lawyer, and a law
                firm on retainer. Tomorrow: an FSCA inspection with nothing ready. Halogate is the
                difference."
              </blockquote>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg border bg-red-500/5 border-red-500/20">
                  <p className="font-semibold text-sm text-red-600 dark:text-red-400 mb-2">
                    Their Status Quo
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Excel compliance trackers</li>
                    <li>• Word document policies, never updated</li>
                    <li>• WhatsApp threads with consultants</li>
                    <li>• Law firm: $15–50K per licensing application</li>
                    <li>• Zero continuous evidence collection</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg border bg-amber-500/5 border-amber-500/20">
                  <p className="font-semibold text-sm text-amber-600 dark:text-amber-400 mb-2">
                    Their Urgent Problem
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• MiCA enforcement live Dec 30, 2024</li>
                    <li>• FSCA CASP licensing active now</li>
                    <li>• FATF Travel Rule enforced in 50+ jurisdictions</li>
                    <li>• NDPA applies to all Nigerian VASPs</li>
                    <li>• Kenya VASP Act 2025 — new obligations</li>
                  </ul>
                </div>
                <div className="p-4 rounded-lg border bg-green-500/5 border-green-500/20">
                  <p className="font-semibold text-sm text-green-600 dark:text-green-400 mb-2">
                    What Halogate Provides
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• CASP authorization readiness score</li>
                    <li>• Regulator-ready evidence packages</li>
                    <li>• Blockchain-anchored audit trail</li>
                    <li>• Continuous control monitoring</li>
                    <li>• Cross-border corridor intelligence</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> CASP-Specific Objection Handlers
              </CardTitle>
              <CardDescription>
                The objections you'll hear from digital asset companies — and how to answer them
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {caspObjectionHandlers.map((handler, index) => {
                const Icon = handler.icon;
                return (
                  <div key={index} className="group rounded-lg border p-4 space-y-2">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-md bg-red-500/10 shrink-0">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                      </div>
                      <p className="text-sm font-medium text-red-600 dark:text-red-400">
                        {handler.objection}
                      </p>
                    </div>
                    <div className="flex items-start gap-3 pl-2">
                      <div className="p-2 rounded-md bg-green-500/10 shrink-0">
                        <Icon className="h-4 w-4 text-green-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">{handler.response}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 h-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => copyToClipboard(handler.response)}
                        >
                          <Copy className="h-3 w-3 mr-1" /> Copy
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
          <Card className="border-green-500/30 bg-green-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" /> The Inspection Question (Closing
                Move)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="border-l-4 border-green-500 pl-4 italic text-muted-foreground">
                "Ask your prospect: 'If the FSCA or NDPC showed up for an unannounced inspection
                tomorrow — what would you hand them?' If they pause, you've identified the gap.
                Halogate generates that package in minutes, blockchain-anchored, with a full control
                evidence trail. That's what they need to hand a regulator."
              </blockquote>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() =>
                  copyToClipboard(
                    "Ask your prospect: 'If the FSCA or NDPC showed up for an unannounced inspection tomorrow — what would you hand them?' If they pause, you've identified the gap. Halogate generates that package in minutes, blockchain-anchored, with a full control evidence trail. That's what they need to hand a regulator.",
                  )
                }
              >
                <Copy className="h-4 w-4 mr-2" /> Copy Closing Move
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="corridor-demos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" /> Corridor-Specific Talking Points
              </CardTitle>
              <CardDescription>
                Tailor your demo to the prospect's specific expansion corridor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Corridor</TableHead>
                    <TableHead>Overlap</TableHead>
                    <TableHead>Timeline</TableHead>
                    <TableHead>Talking Point</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {corridorDemoPoints.map((point, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium whitespace-nowrap">
                        {point.corridor}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`${parseInt(point.overlap) >= 70 ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30" : parseInt(point.overlap) >= 55 ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-red-500/10 text-red-600 border-red-500/30"}`}
                        >
                          {point.overlap}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {point.timeline}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground flex-1">{point.hook}</p>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyToClipboard(point.hook)}
                            className="shrink-0"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Competitive Kill Shot
              </CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="border-l-4 border-amber-500 pl-4 italic text-muted-foreground">
                "Ask your prospect: 'How long would it take your current vendor to tell you which of
                your Nigerian NDPA controls transfer to the EU?' If the answer is 'we'd need a
                consulting engagement,' you've won. We do it in 30 seconds."
              </blockquote>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() =>
                  copyToClipboard(
                    "Ask your prospect: 'How long would it take your current vendor to tell you which of your Nigerian NDPA controls transfer to the EU?' If the answer is 'we'd need a consulting engagement,' you've won. We do it in 30 seconds.",
                  )
                }
              >
                {" "}
                <Copy className="h-4 w-4 mr-2" /> Copy Kill Shot
              </Button>
            </CardContent>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="differentiators" className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            {keyDifferentiators.map((diff, index) => {
              const Icon = diff.icon;
              return (
                <Card key={index} className="group hover-elevate">
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <Badge variant="outline" className="mb-2">
                        {" "}
                        {diff.hook}
                      </Badge>{" "}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(diff.pitch)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {" "}
                        <Copy className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Icon className={`h-5 w-5 ${diff.color}`} /> {diff.title}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <p className="text-sm text-muted-foreground italic"> "{diff.pitch}"</p>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-amber-500" /> The Giant's Flaw (Opening Hook)
              </CardTitle>{" "}
              <CardDescription>Use this to open the security conversation</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
                {" "}
                "Most industry giants use 'Shared Database' encryption. If one tenant is breached,
                or an admin's master key is leaked, every customer's data is at risk. We take a
                fundamentally different approach..."
              </blockquote>{" "}
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() =>
                  copyToClipboard(
                    "Most industry giants use 'Shared Database' encryption. If one tenant is breached, or an admin's master key is leaked, every customer's data is at risk. We take a fundamentally different approach...",
                  )
                }
              >
                {" "}
                <Copy className="h-4 w-4 mr-2" /> Copy Opening
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="comparison">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Feature Comparison Matrix</CardTitle>{" "}
              <CardDescription>Halogate vs</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Feature</TableHead> <TableHead>Legacy Giants</TableHead>{" "}
                    <TableHead>Halogate</TableHead> <TableHead>Why It Matters</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {competitiveFeatures.map((row, index) => (
                    <TableRow key={index}>
                      {" "}
                      <TableCell className="font-medium">{row.feature}</TableCell>{" "}
                      <TableCell className="text-muted-foreground">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <XCircle className="h-4 w-4 text-red-500" /> {row.legacyGiants}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
                          <span className="font-medium">{row.halogate}</span>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-sm text-muted-foreground">
                        {" "}
                        {row.whyItMatters}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="objections" className="space-y-4">
          {" "}
          <div className="grid gap-4">
            {" "}
            {objectionHandlers.map((handler, index) => {
              const Icon = handler.icon;
              return (
                <Card key={index} className="group">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="p-2 rounded-md bg-red-500/10">
                        {" "}
                        <AlertTriangle className="h-5 w-5 text-red-500" />{" "}
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <CardTitle className="text-base text-red-600 dark:text-red-400">
                          {" "}
                          {handler.objection}
                        </CardTitle>{" "}
                      </div>{" "}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyToClipboard(handler.response)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {" "}
                        <Copy className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-start gap-3 pl-12">
                      {" "}
                      <div className="p-2 rounded-md bg-green-500/10">
                        {" "}
                        <Icon className="h-5 w-5 text-green-500" />{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground"> {handler.response}</p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="roi">
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <TrendingUp className="h-5 w-5 text-green-500" /> Cost Comparison
                </CardTitle>{" "}
                <CardDescription>
                  Typical mid-market company (100-500 employees)
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-6">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <div className="flex items-center justify-between p-4 bg-red-500/10 rounded-lg">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Legacy Giant Annual Cost</p>{" "}
                      <p className="text-2xl font-bold text-red-500">
                        {" "}
                        ${roiCalculation.legacyAnnual.toLocaleString()}
                      </p>{" "}
                    </div>{" "}
                    <XCircle className="h-8 w-8 text-red-500" />{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between p-4 bg-green-500/10 rounded-lg">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Halogate Annual Cost</p>{" "}
                      <p className="text-2xl font-bold text-green-500">
                        {" "}
                        ${roiCalculation.halogateAnnual.toLocaleString()}
                      </p>{" "}
                    </div>{" "}
                    <CheckCircle2 className="h-8 w-8 text-green-500" />{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg border-2 border-primary/30">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Annual Savings</p>{" "}
                      <p className="text-3xl font-bold text-primary">
                        {" "}
                        ${roiCalculation.savings.toLocaleString()}
                      </p>{" "}
                    </div>{" "}
                    <Badge className="text-lg px-4 py-2">
                      {" "}
                      {roiCalculation.savingsPercent}% OFF
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Additional Value</CardTitle>{" "}
                <CardDescription>Benefits not included in legacy pricing</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  {roiCalculation.additionalBenefits.map((benefit, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />{" "}
                      <span className="text-sm">{benefit}</span>{" "}
                    </div>
                  ))}
                </div>{" "}
                <div className="mt-6 p-4 bg-gradient-to-r from-primary/10 to-transparent rounded-lg">
                  {" "}
                  <p className="text-sm font-medium mb-2">Quick Math for Prospects:</p>{" "}
                  <p className="text-muted-foreground text-sm">
                    {" "}
                    "At ${roiCalculation.savings.toLocaleString()} annual savings, Halogate pays for
                    itself in the first 6 months. The other 6 months? Pure value."
                  </p>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Card className="border-amber-500/30 bg-amber-500/5">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Lock className="h-5 w-5 text-amber-500" /> Closing Statement
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <blockquote className="text-lg italic">
            {" "}
            "You're not choosing between 'big and safe' versus 'small and risky.' You're choosing
            between legacy architecture with shared keys and modern architecture with cryptographic
            isolation. The small team isn't a bug—it's a feature. Fewer people with access means
            fewer attack vectors."
          </blockquote>{" "}
          <Button
            className="mt-4"
            onClick={() =>
              copyToClipboard(
                "You're not choosing between 'big and safe' versus 'small and risky.' You're choosing between legacy architecture with shared keys and modern architecture with cryptographic isolation. The small team isn't a bug—it's a feature. Fewer people with access means fewer attack vectors.",
              )
            }
          >
            {" "}
            <Copy className="h-4 w-4 mr-2" /> Copy Closing Statement
          </Button>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
