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

const objectionHandlers = [
  {
    objection: '"You\'re too small. What if you go out of business?"',
    response: "Our architecture is designed for portability. Every tenant's data is encrypted with their own key. If needed, we can export your entire dataset with a single command. Unlike giants where your data is tangled in a shared database, your data is cleanly isolated and always yours.",
    icon: Building2,
  },
  {
    objection: '"The big players have more features."',
    response: "They also have more legacy debt. Our platform targets high automation through modern architecture. We focus on the 20% of features that solve 80% of compliance needs, executed flawlessly without the technical debt of legacy systems.",
    icon: Cpu,
  },
  {
    objection: '"My auditor has never heard of you."',
    response: "Show them our architecture diagram. Per-tenant KMS, cryptographic isolation, continuous monitoring. They'll recognize enterprise-grade security regardless of brand name. We provide audit-ready evidence packages.",
    icon: Shield,
  },
  {
    objection: '"What about 24/7 support?"',
    response: "Our reseller partners provide Tier 1 support. For platform-level issues, you get direct access to the team - not a ticket queue. We prioritize by impact and respond within business hours. Small team means no bureaucracy, faster decisions, and people who actually know the product.",
    icon: Clock,
  },
  {
    objection: '"We need SOC 2 / ISO 27001 certification."',
    response: "Our platform is architected to meet SOC 2 Type II and ISO 27001 requirements. We can provide auditors with detailed architecture documentation showing HOW your data is protected at the infrastructure level, with evidence packages that demonstrate control effectiveness.",
    icon: CheckCircle2,
  },
];

const keyDifferentiators = [
  {
    title: "Cryptographic Isolation",
    hook: "The Security Gap",
    pitch: "We provide every single customer with their own dedicated, Hardware-Security-Module (HSM) backed encryption key. Even we cannot see your data without your specific tenant key being active. We don't just 'separate' your data; we mathematically lock it away from everyone else.",
    icon: Key,
    color: "text-primary",
  },
  {
    title: "Continuous Resilience",
    hook: "The Agility Factor",
    pitch: "Our platform is built on a modern, automated 'Pulse' architecture. We monitor health at the tenant level. While giants look at 'system averages,' we see YOUR specific experience. We patch and evolve in days, not quarters.",
    icon: RefreshCw,
    color: "text-green-500",
  },
  {
    title: "Radical Transparency",
    hook: "Trust & Transparency",
    pitch: "Our Reseller partners have a direct 'Status Webhook' into our core. You get real-time status updates and post-incident reviews for significant events. You aren't just a tenant; you are a partner in a resilient ecosystem.",
    icon: Eye,
    color: "text-blue-500",
  },
  {
    title: "True Data Erasure",
    hook: "Crypto-Shredding",
    pitch: "When a customer requests data deletion, we don't just 'mark' records. We destroy the encryption key. The data becomes mathematically unrecoverable. GDPR's 'right to erasure' isn't a checkbox for us—it's cryptographically enforced.",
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
      toast({ title: "Export Failed", description: "Could not generate the PDF. Please try again.", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild data-testid="button-back">
            <Link href="/partners/portal">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-battlecard-title">
              Sales Battlecard
            </h1>
            <p className="text-muted-foreground">
              Competitive positioning guide for reseller partners
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={handleExportPdf}
          disabled={isExporting}
          data-testid="button-download-pdf"
        >
          <Download className="h-4 w-4 mr-2" />
          {isExporting ? "Exporting..." : "Export as PDF"}
        </Button>
      </div>

      <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Value Proposition Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg">
            <span className="font-semibold">Halogate</span> delivers enterprise-grade privacy compliance 
            with <span className="text-primary font-semibold">per-tenant cryptographic isolation</span> at 
            <span className="text-green-500 font-semibold"> significantly lower cost</span> than legacy enterprise platforms. 
            Our lean architecture means faster response times, not slower.
          </p>
        </CardContent>
      </Card>

      <Tabs defaultValue="differentiators" className="space-y-4">
        <TabsList>
          <TabsTrigger value="differentiators" data-testid="tab-differentiators">
            Key Differentiators
          </TabsTrigger>
          <TabsTrigger value="comparison" data-testid="tab-comparison">
            Feature Comparison
          </TabsTrigger>
          <TabsTrigger value="objections" data-testid="tab-objections">
            Objection Handling
          </TabsTrigger>
          <TabsTrigger value="roi" data-testid="tab-roi">
            ROI Calculator
          </TabsTrigger>
        </TabsList>

        <TabsContent value="differentiators" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {keyDifferentiators.map((diff, index) => {
              const Icon = diff.icon;
              return (
                <Card key={index} className="group hover-elevate">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="mb-2">
                        {diff.hook}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => copyToClipboard(diff.pitch)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${diff.color}`} />
                      {diff.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground italic">
                      "{diff.pitch}"
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                The Giant's Flaw (Opening Hook)
              </CardTitle>
              <CardDescription>
                Use this to open the security conversation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
                "Most industry giants use 'Shared Database' encryption. If one tenant is breached, 
                or an admin's master key is leaked, every customer's data is at risk. 
                We take a fundamentally different approach..."
              </blockquote>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-4"
                onClick={() => copyToClipboard("Most industry giants use 'Shared Database' encryption. If one tenant is breached, or an admin's master key is leaked, every customer's data is at risk. We take a fundamentally different approach...")}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy Opening
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <Card>
            <CardHeader>
              <CardTitle>Feature Comparison Matrix</CardTitle>
              <CardDescription>
                Halogate vs. Legacy Giants (OneTrust, TrustArc, etc.)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead>Legacy Giants</TableHead>
                    <TableHead>Halogate</TableHead>
                    <TableHead>Why It Matters</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {competitiveFeatures.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{row.feature}</TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-red-500" />
                          {row.legacyGiants}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                          <span className="font-medium">{row.halogate}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {row.whyItMatters}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="objections" className="space-y-4">
          <div className="grid gap-4">
            {objectionHandlers.map((handler, index) => {
              const Icon = handler.icon;
              return (
                <Card key={index} className="group">
                  <CardHeader className="pb-2">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-md bg-red-500/10">
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-base text-red-600 dark:text-red-400">
                          {handler.objection}
                        </CardTitle>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => copyToClipboard(handler.response)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-3 pl-12">
                      <div className="p-2 rounded-md bg-green-500/10">
                        <Icon className="h-5 w-5 text-green-500" />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {handler.response}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="roi">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Cost Comparison
                </CardTitle>
                <CardDescription>
                  Typical mid-market company (100-500 employees)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-red-500/10 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">Legacy Giant Annual Cost</p>
                      <p className="text-2xl font-bold text-red-500">
                        ${roiCalculation.legacyAnnual.toLocaleString()}
                      </p>
                    </div>
                    <XCircle className="h-8 w-8 text-red-500" />
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-green-500/10 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">Halogate Annual Cost</p>
                      <p className="text-2xl font-bold text-green-500">
                        ${roiCalculation.halogateAnnual.toLocaleString()}
                      </p>
                    </div>
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg border-2 border-primary/30">
                    <div>
                      <p className="text-sm text-muted-foreground">Annual Savings</p>
                      <p className="text-3xl font-bold text-primary">
                        ${roiCalculation.savings.toLocaleString()}
                      </p>
                    </div>
                    <Badge className="text-lg px-4 py-2">
                      {roiCalculation.savingsPercent}% OFF
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Additional Value</CardTitle>
                <CardDescription>
                  Benefits not included in legacy pricing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {roiCalculation.additionalBenefits.map((benefit, index) => (
                    <div 
                      key={index}
                      className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                    >
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-sm">{benefit}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-primary/10 to-transparent rounded-lg">
                  <p className="text-sm font-medium mb-2">Quick Math for Prospects:</p>
                  <p className="text-muted-foreground text-sm">
                    "At ${roiCalculation.savings.toLocaleString()} annual savings, 
                    Halogate pays for itself in the first 6 months. 
                    The other 6 months? Pure value."
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-500" />
            Closing Statement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <blockquote className="text-lg italic">
            "You're not choosing between 'big and safe' versus 'small and risky.' 
            You're choosing between legacy architecture with shared keys and modern 
            architecture with cryptographic isolation. The small team isn't a bug—it's 
            a feature. Fewer people with access means fewer attack vectors."
          </blockquote>
          <Button 
            className="mt-4"
            onClick={() => copyToClipboard("You're not choosing between 'big and safe' versus 'small and risky.' You're choosing between legacy architecture with shared keys and modern architecture with cryptographic isolation. The small team isn't a bug—it's a feature. Fewer people with access means fewer attack vectors.")}
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy Closing Statement
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
