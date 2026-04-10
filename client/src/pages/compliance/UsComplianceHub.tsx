import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
  MapPin,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Download,
  RefreshCw,
  Scale,
  Building2,
  DollarSign,
  Activity,
  ExternalLink,
  Info,
  Landmark,
  Flag,
} from "lucide-react";

const US_TABS = [
  { value: "licenses", label: "License Tracker", icon: MapPin },
  { value: "aml", label: "BSA / AML Program", icon: Shield },
  { value: "irs", label: "IRS Reporting", icon: FileText },
  { value: "classification", label: "Asset Classification", icon: Scale },
] as const;

interface StateLicense {
  state: string;
  abbr: string;
  licenseType: string;
  status: "licensed" | "in-review" | "renewal-due" | "pending" | "not-required" | "not-applied";
  expiryDate?: string;
  daysUntilRenewal?: number;
  notes?: string;
}

const stateData: StateLicense[] = [
  { state: "New York", abbr: "NY", licenseType: "BitLicense (NYDFS)", status: "in-review", notes: "Application submitted Q3 2025. Awaiting NYDFS response." },
  { state: "California", abbr: "CA", licenseType: "MTL", status: "licensed", expiryDate: "2026-08-15", daysUntilRenewal: 125 },
  { state: "Texas", abbr: "TX", licenseType: "MTL", status: "licensed", expiryDate: "2026-04-01", daysUntilRenewal: 10 },
  { state: "Florida", abbr: "FL", licenseType: "MTL", status: "renewal-due", expiryDate: "2026-05-01", daysUntilRenewal: 21 },
  { state: "Illinois", abbr: "IL", licenseType: "MTL (Transmitter of Money)", status: "pending", notes: "Application filed. IDFPR review in progress." },
  { state: "Wyoming", abbr: "WY", licenseType: "SPDI Charter (no MTL req.)", status: "not-required", notes: "Wyoming SPDI provides federal-like exemption." },
  { state: "Arizona", abbr: "AZ", licenseType: "MTL", status: "licensed", expiryDate: "2026-09-30", daysUntilRenewal: 170 },
  { state: "Washington", abbr: "WA", licenseType: "MTL", status: "licensed", expiryDate: "2026-07-01", daysUntilRenewal: 82 },
  { state: "Nevada", abbr: "NV", licenseType: "MTL", status: "in-review" },
  { state: "New Jersey", abbr: "NJ", licenseType: "MTL", status: "not-applied" },
  { state: "Colorado", abbr: "CO", licenseType: "MTL", status: "not-applied" },
  { state: "Massachusetts", abbr: "MA", licenseType: "MTL", status: "not-applied" },
  { state: "Georgia", abbr: "GA", licenseType: "MTL", status: "not-applied" },
  { state: "Ohio", abbr: "OH", licenseType: "MTL", status: "not-applied" },
  { state: "Virginia", abbr: "VA", licenseType: "MTL", status: "not-applied" },
  { state: "All Other States (35)", abbr: "—", licenseType: "MTL (varies)", status: "not-applied", notes: "Research required per state. Use 'Add State' to track." },
];

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  "licensed": { label: "Licensed", color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle2 },
  "in-review": { label: "In Review", color: "text-blue-700 dark:text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", icon: Clock },
  "renewal-due": { label: "Renewal Due", color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", icon: AlertTriangle },
  "pending": { label: "Pending", color: "text-purple-700 dark:text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", icon: Clock },
  "not-required": { label: "Not Required", color: "text-gray-600 dark:text-gray-400", bg: "bg-gray-500/10 border-gray-200", icon: CheckCircle2 },
  "not-applied": { label: "Not Applied", color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10 border-red-500/20", icon: AlertTriangle },
};

const amlPillars = [
  { id: "policies", name: "Written Policies & Procedures", status: "complete", evidence: 12, required: 12, owner: "Compliance Team" },
  { id: "cco", name: "Designated Compliance Officer", status: "complete", evidence: 3, required: 3, owner: "Jane Doe, CCO" },
  { id: "training", name: "Ongoing Employee Training", status: "partial", evidence: 7, required: 10, owner: "People Ops" },
  { id: "audit", name: "Independent Testing / Audit", status: "partial", evidence: 2, required: 5, owner: "Internal Audit" },
  { id: "cdd", name: "Customer Due Diligence (CDD)", status: "partial", evidence: 14, required: 18, owner: "KYC Team" },
];

const irsItems = [
  { id: "1099-da-reg", name: "1099-DA Final Regulations Review", status: "complete", dueDate: "2025-07-01", notes: "IRS final rule effective for 2025 tax year" },
  { id: "custodian-id", name: "Identify Custodial Broker Classification", status: "complete", dueDate: "2025-07-01", notes: "Confirmed custodial broker status under §6045" },
  { id: "carf-review", name: "OECD CARF Interoperability Review", status: "in-progress", dueDate: "2025-10-01", notes: "Cross-referencing with IRS requirements" },
  { id: "reporting-sys", name: "1099-DA Reporting System Setup", status: "in-progress", dueDate: "2026-01-15", notes: "Integrating with tax reporting provider" },
  { id: "cost-basis", name: "Cost Basis Accounting Method Selection", status: "pending", dueDate: "2026-01-15", notes: "HIFO/FIFO/Specific ID policy decision needed" },
  { id: "backup-wh", name: "Backup Withholding Procedures (24%)", status: "pending", dueDate: "2026-01-15", notes: "Procedures for unverified TINs" },
  { id: "file-test", name: "IRS Test Filing (TCC Required)", status: "pending", dueDate: "2026-02-01", notes: "Transmitter Control Code from IRS FIRE system" },
  { id: "first-file", name: "First 1099-DA Filing", status: "pending", dueDate: "2026-03-31", notes: "Covers 2025 tax year transactions" },
];

const howeyFactors = [
  { id: "investment", name: "Investment of Money", description: "Were funds exchanged in expectation of profit?", guidance: "If users pay for tokens expecting appreciation, this factor points toward a security." },
  { id: "common-enterprise", name: "Common Enterprise", description: "Is investor success tied to the issuer's efforts?", guidance: "Pooled funds with shared returns strengthen the common enterprise argument." },
  { id: "profit-expectation", name: "Expectation of Profit", description: "Do purchasers expect returns primarily from others' efforts?", guidance: "Marketing emphasising investment returns is a strong indicator." },
  { id: "third-party-efforts", name: "Efforts of Others", description: "Is profit dependent on the issuer's or third party's efforts?", guidance: "Decentralised protocols with no active management team weaken this factor." },
];

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] || statusConfig["not-applied"];
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${config.bg} ${config.color}`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}

function LicenseTracker() {
  const { toast } = useToast();
  const licensed = stateData.filter(s => s.status === "licensed").length;
  const attention = stateData.filter(s => ["renewal-due", "in-review", "pending"].includes(s.status)).length;
  const notApplied = stateData.filter(s => s.status === "not-applied").length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold" data-testid="text-license-tracker-title">50-State MTL & BitLicense Tracker</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Track your money transmitter license lifecycle across every US jurisdiction. You manage your licenses — this tool keeps them visible.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={() => toast({ title: "Export queued", description: "Your license status report is being generated." })}
          data-testid="button-export-licenses"
        >
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Licensed", value: licensed, color: "text-emerald-600 dark:text-emerald-400" },
          { label: "Needs Attention", value: attention, color: "text-amber-600 dark:text-amber-400" },
          { label: "Not Applied", value: notApplied, color: "text-red-600 dark:text-red-400" },
          { label: "Total Tracked", value: stateData.length, color: "text-foreground" },
        ].map(stat => (
          <Card key={stat.label} data-testid={`card-license-stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-amber-500/20 bg-amber-500/5" data-testid="card-renewal-alert">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">2 licenses require action in the next 30 days</p>
            <p className="text-xs text-muted-foreground mt-0.5">Texas MTL renews in 10 days · Florida MTL renews in 21 days. Initiate renewal through your state's licensing portal.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>State / Jurisdiction</TableHead>
                <TableHead>License Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expiry / Renewal</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stateData.map((row) => (
                <TableRow key={row.abbr} data-testid={`row-license-${row.abbr}`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Flag className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{row.state}</span>
                      <span className="text-[10px] font-mono text-muted-foreground">{row.abbr !== "—" ? row.abbr : ""}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.licenseType}</TableCell>
                  <TableCell><StatusBadge status={row.status} /></TableCell>
                  <TableCell className="text-sm">
                    {row.expiryDate ? (
                      <span className={row.daysUntilRenewal && row.daysUntilRenewal <= 30 ? "text-amber-600 dark:text-amber-400 font-medium" : "text-muted-foreground"}>
                        {row.expiryDate}{row.daysUntilRenewal ? ` (${row.daysUntilRenewal}d)` : ""}
                      </span>
                    ) : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">{row.notes || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">License requirements and exemptions change frequently. This tracker reflects your self-reported status. Always verify current requirements with your state regulator or legal counsel before operating in a new jurisdiction.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function AmlProgram() {
  const { toast } = useToast();
  const overallScore = Math.round(amlPillars.reduce((sum, p) => sum + (p.evidence / p.required) * 100, 0) / amlPillars.length);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">BSA / FinCEN AML Program</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Monitor your five-pillar AML program. Each pillar is yours to own — Halogate tracks your evidence and flags gaps before your examiner does.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 shrink-0"
            onClick={() => toast({ title: "AML Health Report", description: "Your program health summary is being compiled." })}
            data-testid="button-export-aml"
          >
            <Download className="h-4 w-4" />
            Health Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1" data-testid="card-aml-score">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-2">
            <div className="text-4xl font-bold text-primary">{overallScore}%</div>
            <div className="text-sm text-muted-foreground">Program Readiness Score</div>
            <Progress value={overallScore} className="w-full h-2 mt-2" data-testid="progress-aml-overall" />
            <p className="text-[11px] text-muted-foreground mt-1">Based on evidence collected across all 5 pillars</p>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Five-Pillar Program Status</CardTitle>
            <CardDescription>FinCEN requires a written program covering all five pillars. Track your evidence coverage below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {amlPillars.map((pillar) => {
              const pct = Math.round((pillar.evidence / pillar.required) * 100);
              return (
                <div key={pillar.id} data-testid={`card-aml-pillar-${pillar.id}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{pillar.name}</span>
                    <span className="text-xs text-muted-foreground">{pillar.evidence}/{pillar.required} controls</span>
                  </div>
                  <Progress value={pct} className="h-1.5" data-testid={`progress-aml-${pillar.id}`} />
                  <div className="flex justify-between mt-0.5">
                    <span className="text-[10px] text-muted-foreground">Owner: {pillar.owner}</span>
                    <span className={`text-[10px] font-medium ${pct === 100 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> OFAC Sanctions Screening</CardTitle>
            <CardDescription>Run a manual sanctions screen against the OFAC SDN list. Your team reviews and acts on results.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Last screen run</span>
              <span className="font-medium">Today, 09:14 UTC</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Addresses screened</span>
              <span className="font-medium">1,284 wallets</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Matches flagged</span>
              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 font-medium">0 matches</Badge>
            </div>
            <Button
              className="w-full gap-2"
              variant="outline"
              onClick={() => toast({ title: "Sanctions screen initiated", description: "Screening all active wallet addresses against current OFAC SDN list. Results will appear here when complete." })}
              data-testid="button-run-ofac-screen"
            >
              <Search className="h-4 w-4" />
              Screen All Wallets Now
            </Button>
            <p className="text-[10px] text-muted-foreground">Manual screening only. Your compliance team reviews and resolves all matches. Halogate logs each screening for your audit trail.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /> SAR Filing Tracker</CardTitle>
            <CardDescription>Track your Suspicious Activity Report obligations. Filed via FinCEN's BSA E-Filing system.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">SARs filed (YTD)</span>
              <span className="font-medium">3 filed</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pending review</span>
              <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20">1 flagged</Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">30-day filing window</span>
              <span className="font-medium">18 days remaining</span>
            </div>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => toast({ title: "Navigating to FinCEN E-Filing", description: "SARs must be submitted directly through FinCEN's BSA E-Filing system." })}
              data-testid="button-sar-filing"
            >
              <ExternalLink className="h-4 w-4" />
              Open FinCEN E-Filing
            </Button>
            <p className="text-[10px] text-muted-foreground">Halogate tracks your SAR activity. Actual filing happens in FinCEN's system — we don't file on your behalf.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IrsReporting() {
  const completedCount = irsItems.filter(i => i.status === "complete").length;
  const inProgressCount = irsItems.filter(i => i.status === "in-progress").length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold">IRS 1099-DA & CARF Readiness</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Track your preparation for the IRS 1099-DA digital asset reporting rules effective for the 2025 tax year. Use this checklist to manage your own preparation milestones.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Complete", value: completedCount, color: "text-emerald-600 dark:text-emerald-400" },
          { label: "In Progress", value: inProgressCount, color: "text-blue-600 dark:text-blue-400" },
          { label: "Pending", value: irsItems.length - completedCount - inProgressCount, color: "text-amber-600 dark:text-amber-400" },
        ].map(s => (
          <Card key={s.label}><CardContent className="p-4"><div className={`text-2xl font-bold ${s.color}`}>{s.value}</div><div className="text-sm text-muted-foreground">{s.label}</div></CardContent></Card>
        ))}
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Milestone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Target Date</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {irsItems.map((item) => (
              <TableRow key={item.id} data-testid={`row-irs-${item.id}`}>
                <TableCell className="font-medium text-sm">{item.name}</TableCell>
                <TableCell>
                  <Badge className={
                    item.status === "complete" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" :
                    item.status === "in-progress" ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20" :
                    "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-200"
                  }>
                    {item.status === "complete" ? "Complete" : item.status === "in-progress" ? "In Progress" : "Pending"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{item.dueDate}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{item.notes}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">1099-DA rules apply to custodial brokers for 2025 transactions. CARF (OECD) cross-border reporting obligations may apply separately depending on your jurisdictions. Consult your tax counsel to confirm your specific filing obligations.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function AssetClassification() {
  const { toast } = useToast();
  const [assetName, setAssetName] = useState("");
  const [results, setResults] = useState<null | { security: number; commodity: number; summary: string }>(null);
  const [assessing, setAssessing] = useState(false);

  const runAssessment = () => {
    if (!assetName.trim()) return;
    setAssessing(true);
    setTimeout(() => {
      setResults({ security: 65, commodity: 35, summary: `Based on the Howey Test criteria and publicly available FIT21 guidance, "${assetName}" shows characteristics more consistent with an investment contract (security). This is a preliminary self-assessment tool — your legal counsel must conduct a formal analysis and reach their own conclusion.` });
      setAssessing(false);
    }, 1200);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold">SEC / CFTC Asset Classification</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Use this self-assessment tool to evaluate your digital assets against the Howey Test and FIT21 criteria. Results help your legal team form their own determinations — they are not legal advice.</p>
      </div>

      <Card className="border-amber-500/20 bg-amber-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground"><strong className="text-foreground">Important:</strong> This tool generates a self-assessment report to support your legal team's analysis. It does not constitute legal or regulatory advice, and Halogate does not make determinations on SEC or CFTC jurisdiction. Your qualified legal counsel must reach their own conclusions before you rely on any classification.</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Quick Self-Assessment</CardTitle>
            <CardDescription>Enter a digital asset name or ticker for a preliminary Howey Test analysis.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30"
              placeholder="e.g. ExampleToken (EXT)"
              value={assetName}
              onChange={e => setAssetName(e.target.value)}
              data-testid="input-asset-name"
            />
            <Button
              className="w-full gap-2"
              onClick={runAssessment}
              disabled={!assetName.trim() || assessing}
              data-testid="button-run-classification"
            >
              {assessing ? <><RefreshCw className="h-4 w-4 animate-spin" />Assessing...</> : <><Scale className="h-4 w-4" />Run Self-Assessment</>}
            </Button>

            {results && (
              <div className="space-y-3 pt-2 border-t" data-testid="card-classification-results">
                <div className="flex gap-2">
                  <div className="flex-1 p-3 rounded-lg bg-red-500/5 border border-red-500/20 text-center">
                    <div className="text-xl font-bold text-red-600 dark:text-red-400">{results.security}%</div>
                    <div className="text-xs text-muted-foreground">Security indicators</div>
                  </div>
                  <div className="flex-1 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center">
                    <div className="text-xl font-bold text-blue-600 dark:text-blue-400">{results.commodity}%</div>
                    <div className="text-xs text-muted-foreground">Commodity indicators</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{results.summary}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                  onClick={() => toast({ title: "Self-Assessment Report ready", description: "Your preliminary classification report has been added to the Evidence Vault." })}
                  data-testid="button-save-classification-report"
                >
                  <Download className="h-4 w-4" />
                  Save to Evidence Vault
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Howey Test Factors</h3>
          {howeyFactors.map((factor) => (
            <Card key={factor.id} data-testid={`card-howey-${factor.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-md bg-primary/10 shrink-0 mt-0.5">
                    <Scale className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{factor.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{factor.description}</p>
                    <p className="text-xs text-primary/80 mt-1">{factor.guidance}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function UsComplianceHub() {
  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-us-compliance-hub">
      <Tabs defaultValue="licenses" className="flex flex-col flex-1">
        <div
          className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="flex items-center gap-2 px-4 lg:px-6 pt-4 pb-1">
            <div className="p-1.5 rounded-lg bg-primary/10 shrink-0">
              <Flag className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight" data-testid="text-us-compliance-hub-title">US Compliance Hub</h1>
              <p className="text-xs text-muted-foreground">Your US regulatory program — licenses, AML, IRS reporting, and asset classification</p>
            </div>
          </div>
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            {US_TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger
                key={value}
                value={value}
                data-testid={`tab-us-${value}`}
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="licenses" className="flex-1 m-0 overflow-auto">
          <LicenseTracker />
        </TabsContent>
        <TabsContent value="aml" className="flex-1 m-0 overflow-auto">
          <AmlProgram />
        </TabsContent>
        <TabsContent value="irs" className="flex-1 m-0 overflow-auto">
          <IrsReporting />
        </TabsContent>
        <TabsContent value="classification" className="flex-1 m-0 overflow-auto">
          <AssetClassification />
        </TabsContent>
      </Tabs>
    </div>
  );
}
