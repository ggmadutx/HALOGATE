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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
  Activity,
  ExternalLink,
  Info,
  Flag,
  Plus,
  Folder,
  Package,
  ArrowRight,
  UserCheck,
  Bell,
  ClipboardCheck,
  FilePlus,
  ChevronRight,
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
  statePortalUrl?: string;
}

const stateData: StateLicense[] = [
  { state: "New York", abbr: "NY", licenseType: "BitLicense (NYDFS)", status: "in-review", notes: "Application submitted Q3 2025. Awaiting NYDFS response.", statePortalUrl: "https://www.dfs.ny.gov" },
  { state: "California", abbr: "CA", licenseType: "MTL", status: "licensed", expiryDate: "2026-08-15", daysUntilRenewal: 125, statePortalUrl: "https://dfpi.ca.gov" },
  { state: "Texas", abbr: "TX", licenseType: "MTL", status: "licensed", expiryDate: "2026-04-01", daysUntilRenewal: 10, statePortalUrl: "https://banking.texas.gov" },
  { state: "Florida", abbr: "FL", licenseType: "MTL", status: "renewal-due", expiryDate: "2026-05-01", daysUntilRenewal: 21, statePortalUrl: "https://www.flofr.gov" },
  { state: "Illinois", abbr: "IL", licenseType: "MTL (Transmitter of Money)", status: "pending", notes: "Application filed. IDFPR review in progress.", statePortalUrl: "https://idfpr.illinois.gov" },
  { state: "Wyoming", abbr: "WY", licenseType: "SPDI Charter (no MTL req.)", status: "not-required", notes: "Wyoming SPDI provides federal-like exemption." },
  { state: "Arizona", abbr: "AZ", licenseType: "MTL", status: "licensed", expiryDate: "2026-09-30", daysUntilRenewal: 170, statePortalUrl: "https://difi.az.gov" },
  { state: "Washington", abbr: "WA", licenseType: "MTL", status: "licensed", expiryDate: "2026-07-01", daysUntilRenewal: 82, statePortalUrl: "https://dfi.wa.gov" },
  { state: "Nevada", abbr: "NV", licenseType: "MTL", status: "in-review", statePortalUrl: "https://fid.nv.gov" },
  { state: "New Jersey", abbr: "NJ", licenseType: "MTL", status: "not-applied", statePortalUrl: "https://www.dobi.nj.gov" },
  { state: "Colorado", abbr: "CO", licenseType: "MTL", status: "not-applied", statePortalUrl: "https://dora.colorado.gov" },
  { state: "Massachusetts", abbr: "MA", licenseType: "MTL", status: "not-applied", statePortalUrl: "https://www.mass.gov/orgs/division-of-banks" },
  { state: "Georgia", abbr: "GA", licenseType: "MTL", status: "not-applied", statePortalUrl: "https://dbf.georgia.gov" },
  { state: "Ohio", abbr: "OH", licenseType: "MTL", status: "not-applied", statePortalUrl: "https://com.ohio.gov/divisions/financial-institutions" },
  { state: "Virginia", abbr: "VA", licenseType: "MTL", status: "not-applied", statePortalUrl: "https://www.scc.virginia.gov" },
  { state: "All Other States (35)", abbr: "—", licenseType: "MTL (varies)", status: "not-applied", notes: "Research required per state." },
];

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  "licensed": { label: "Licensed", color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle2 },
  "in-review": { label: "In Review", color: "text-blue-700 dark:text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", icon: Clock },
  "renewal-due": { label: "Renewal Due", color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", icon: AlertTriangle },
  "pending": { label: "Pending", color: "text-purple-700 dark:text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", icon: Clock },
  "not-required": { label: "Not Required", color: "text-gray-600 dark:text-gray-400", bg: "bg-gray-500/10 border-gray-200", icon: CheckCircle2 },
  "not-applied": { label: "Not Applied", color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10 border-red-500/20", icon: AlertTriangle },
};

interface AmlPillar {
  id: string;
  name: string;
  status: "complete" | "partial" | "gap";
  evidence: number;
  required: number;
  owner: string;
  gaps: string[];
  requiredDocs: string[];
}

const amlPillars: AmlPillar[] = [
  { id: "policies", name: "Written Policies & Procedures", status: "complete", evidence: 12, required: 12, owner: "Compliance Team", gaps: [], requiredDocs: ["BSA Policy", "AML Procedures Manual", "Customer Risk Rating Matrix", "Red Flag Indicators", "Transaction Monitoring Thresholds"] },
  { id: "cco", name: "Designated Compliance Officer", status: "complete", evidence: 3, required: 3, owner: "Jane Doe, CCO", gaps: [], requiredDocs: ["CCO Designation Letter", "CCO Resume/Qualifications", "Board Resolution"] },
  { id: "training", name: "Ongoing Employee Training", status: "partial", evidence: 7, required: 10, owner: "People Ops", gaps: ["Annual refresher training records for 3 employees missing", "New hire training completion certificates not uploaded"], requiredDocs: ["Training Program Description", "Annual Training Completion Records", "New Hire Training Records", "Third-Party Training Certificates", "Board/Senior Management Training Records"] },
  { id: "audit", name: "Independent Testing / Audit", status: "partial", evidence: 2, required: 5, owner: "Internal Audit", gaps: ["Independent audit report due (last audit: 18 months ago)", "Audit findings remediation plan not documented", "Auditor qualifications not on file"], requiredDocs: ["Independent Audit Report", "Auditor Qualification Documentation", "Findings Remediation Plan", "Follow-up Testing Results", "Board Presentation of Audit Results"] },
  { id: "cdd", name: "Customer Due Diligence (CDD)", status: "partial", evidence: 14, required: 18, owner: "KYC Team", gaps: ["Beneficial Ownership certification forms for 4 business accounts missing", "EDD procedures for high-risk customer segment not documented"], requiredDocs: ["CDD Policy", "EDD Procedures", "Beneficial Ownership Policy", "High-Risk Customer Criteria", "CDD Review Schedule"] },
];

interface IrsItem {
  id: string;
  name: string;
  status: "complete" | "in-progress" | "pending";
  dueDate: string;
  notes: string;
  evidenceNeeded: string;
}

const irsItems: IrsItem[] = [
  { id: "1099-da-reg", name: "1099-DA Final Regulations Review", status: "complete", dueDate: "2025-07-01", notes: "IRS final rule effective for 2025 tax year", evidenceNeeded: "Regulatory review memo" },
  { id: "custodian-id", name: "Identify Custodial Broker Classification", status: "complete", dueDate: "2025-07-01", notes: "Confirmed custodial broker status under §6045", evidenceNeeded: "Classification memo signed by legal" },
  { id: "carf-review", name: "OECD CARF Interoperability Review", status: "in-progress", dueDate: "2025-10-01", notes: "Cross-referencing with IRS requirements", evidenceNeeded: "CARF gap analysis memo" },
  { id: "reporting-sys", name: "1099-DA Reporting System Setup", status: "in-progress", dueDate: "2026-01-15", notes: "Integrating with tax reporting provider", evidenceNeeded: "Vendor contract + system configuration docs" },
  { id: "cost-basis", name: "Cost Basis Accounting Method Selection", status: "pending", dueDate: "2026-01-15", notes: "HIFO/FIFO/Specific ID policy decision needed", evidenceNeeded: "Board-approved accounting policy" },
  { id: "backup-wh", name: "Backup Withholding Procedures (24%)", status: "pending", dueDate: "2026-01-15", notes: "Procedures for unverified TINs", evidenceNeeded: "Written backup withholding procedures" },
  { id: "file-test", name: "IRS Test Filing (TCC Required)", status: "pending", dueDate: "2026-02-01", notes: "Transmitter Control Code from IRS FIRE system", evidenceNeeded: "TCC approval confirmation + test file receipt" },
  { id: "first-file", name: "First 1099-DA Filing", status: "pending", dueDate: "2026-03-31", notes: "Covers 2025 tax year transactions", evidenceNeeded: "Filed return confirmation + copy" },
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

function LicensePortfolioPackageDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const licensed = stateData.filter(s => s.status === "licensed" || s.status === "not-required").length;
  const pending = stateData.filter(s => ["in-review", "pending"].includes(s.status)).length;
  const gaps = stateData.filter(s => s.status === "not-applied").length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Package className="h-5 w-5 text-primary" />License Portfolio Package</DialogTitle>
          <DialogDescription>Compile your current license status for regulatory disclosure or due diligence review. You submit this to the requesting party — Halogate organises it.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            {[
              { label: "License status summary (all jurisdictions)", done: true },
              { label: "Active license certificates", done: true },
              { label: "Pending application status letters", done: pending > 0 },
              { label: "Renewal calendar (next 90 days)", done: true },
              { label: "Exemption documentation (WY SPDI, etc.)", done: true },
              { label: "Not-applied jurisdiction gap list", done: gaps > 0 },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2 text-sm">
                {item.done ? <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> : <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />}
                <span className={item.done ? "" : "text-muted-foreground"}>{item.label}</span>
                {!item.done && <Badge variant="outline" className="text-[10px] ml-auto">Optional</Badge>}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{licensed} jurisdictions active · {pending} applications in progress · {gaps} gaps not yet tracked</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => { toast({ title: "Portfolio package compiled", description: "License status report added to your Evidence Vault." }); onClose(); }} className="gap-2">
            <Download className="h-4 w-4" />Compile & Save to Evidence Vault
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LicenseTracker() {
  const { toast } = useToast();
  const [packageOpen, setPackageOpen] = useState(false);
  const licensed = stateData.filter(s => s.status === "licensed").length;
  const attention = stateData.filter(s => ["renewal-due", "in-review", "pending"].includes(s.status)).length;
  const notApplied = stateData.filter(s => s.status === "not-applied").length;

  function getLicenseAction(row: StateLicense) {
    if (row.status === "not-applied" && row.statePortalUrl) {
      return (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1"
          onClick={() => toast({ title: `Tracking ${row.state}`, description: `Application requirements added to your pipeline. Visit ${row.statePortalUrl} to begin.` })}
          data-testid={`button-track-${row.abbr}`}
        >
          <Plus className="h-3 w-3" />Track
        </Button>
      );
    }
    if (row.status === "renewal-due" || (row.daysUntilRenewal !== undefined && row.daysUntilRenewal <= 30)) {
      return (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1 border-amber-300 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20"
          onClick={() => toast({ title: `Renewal reminder set`, description: `Your team will be notified 30, 14, and 7 days before the ${row.state} MTL renewal date.` })}
          data-testid={`button-renew-${row.abbr}`}
        >
          <Bell className="h-3 w-3" />Set Reminder
        </Button>
      );
    }
    if (row.status === "in-review") {
      return (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1"
          onClick={() => toast({ title: "Status updated", description: `${row.state} application status recorded.` })}
          data-testid={`button-update-${row.abbr}`}
        >
          <RefreshCw className="h-3 w-3" />Update
        </Button>
      );
    }
    if (row.status === "licensed" && row.statePortalUrl) {
      return (
        <a href={row.statePortalUrl} target="_blank" rel="noopener noreferrer">
          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-muted-foreground" data-testid={`button-portal-${row.abbr}`}>
            <ExternalLink className="h-3 w-3" />Portal
          </Button>
        </a>
      );
    }
    return null;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold" data-testid="text-license-tracker-title">50-State MTL & BitLicense Tracker</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Track your license lifecycle. You manage your licenses through each state's portal — this tracker keeps the full picture in one place.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setPackageOpen(true)}
            data-testid="button-build-license-package"
          >
            <Package className="h-4 w-4" />
            Build Portfolio Package
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2"
            onClick={() => toast({ title: "Export queued", description: "Your license status report is being generated." })}
            data-testid="button-export-licenses"
          >
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <LicensePortfolioPackageDialog open={packageOpen} onClose={() => setPackageOpen(false)} />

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
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">2 licenses require action in the next 30 days</p>
            <p className="text-xs text-muted-foreground mt-0.5">Texas MTL renews in 10 days · Florida MTL renews in 21 days</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 gap-1 border-amber-300 text-amber-700 dark:text-amber-400 h-8 text-xs"
            onClick={() => toast({ title: "Renewal reminders set", description: "You'll receive alerts 30, 14, and 7 days before Texas and Florida renewal dates." })}
            data-testid="button-renewal-reminders-all"
          >
            <Bell className="h-3 w-3" />Set All Reminders
          </Button>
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
                <TableHead>Expiry</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="w-[100px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stateData.map((row) => (
                <TableRow key={row.abbr} data-testid={`row-license-${row.abbr}`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Flag className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{row.state}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.licenseType}</TableCell>
                  <TableCell><StatusBadge status={row.status} /></TableCell>
                  <TableCell className="text-sm">
                    {row.expiryDate ? (
                      <span className={row.daysUntilRenewal && row.daysUntilRenewal <= 30 ? "text-amber-600 dark:text-amber-400 font-medium" : "text-muted-foreground"}>
                        {row.expiryDate}
                      </span>
                    ) : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate">{row.notes || "—"}</TableCell>
                  <TableCell>{getLicenseAction(row)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">License requirements and exemptions change frequently. Always verify current requirements with your state regulator or legal counsel before operating in a new jurisdiction.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function PillarGapDialog({ pillar, open, onClose }: { pillar: AmlPillar | null; open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  if (!pillar) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{pillar.name}</DialogTitle>
          <DialogDescription>Required documents and current gaps for this pillar. Add evidence to close each gap.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {pillar.gaps.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-red-600 dark:text-red-400">Open Gaps</h4>
              {pillar.gaps.map((gap, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-md bg-red-500/5 border border-red-500/15">
                  <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                  <span className="text-xs flex-1">{gap}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2 shrink-0"
                    onClick={() => { toast({ title: "Evidence upload opened", description: "Add your document to close this gap." }); }}
                  >
                    Add Evidence
                  </Button>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">Required Documents</h4>
            {pillar.requiredDocs.map((doc, i) => {
              const isPresent = i < pillar.evidence;
              return (
                <div key={doc} className="flex items-center gap-2 text-sm py-1">
                  {isPresent
                    ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    : <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                  <span className={isPresent ? "text-muted-foreground" : ""}>{doc}</span>
                  {!isPresent && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto h-6 text-[10px] gap-1"
                      onClick={() => toast({ title: `Uploading ${doc}`, description: "Document added to your Evidence Vault." })}
                    >
                      <FilePlus className="h-3 w-3" />Add
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={() => { toast({ title: "Owner notified", description: `${pillar.owner} has been assigned to close remaining gaps.` }); onClose(); }} className="gap-2">
            <UserCheck className="h-4 w-4" />Assign to {pillar.owner}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ExaminationPackageDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const allControls = amlPillars.reduce((s, p) => s + p.required, 0);
  const collectedControls = amlPillars.reduce((s, p) => s + p.evidence, 0);
  const packagePct = Math.round(collectedControls / allControls * 100);

  const packageSections = [
    { name: "1. BSA AML Program Summary", status: "ready", desc: "Overview of your five-pillar program" },
    { name: "2. Written Policies & Procedures", status: "ready", desc: "BSA policy, AML manual, red flags" },
    { name: "3. CCO Designation & Qualifications", status: "ready", desc: "Board resolution + CCO credentials" },
    { name: "4. Training Records", status: "incomplete", desc: "Missing 3 employee completion records" },
    { name: "5. Independent Audit Report", status: "incomplete", desc: "Audit overdue — last conducted 18 months ago" },
    { name: "6. Customer Due Diligence Procedures", status: "incomplete", desc: "EDD procedures not yet uploaded" },
    { name: "7. OFAC Screening Log (Last 12 Months)", status: "ready", desc: "Automated screening records" },
    { name: "8. SAR Filing Summary", status: "ready", desc: "3 SARs filed YTD" },
    { name: "9. Risk Assessment", status: "ready", desc: "Annual BSA risk assessment" },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Package className="h-5 w-5 text-primary" />FinCEN Examination Package</DialogTitle>
          <DialogDescription>Compile your AML program documents for an examiner review. Resolve incomplete sections before submitting to your examiner. Halogate organises the package — you deliver it.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-muted/50 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Package Readiness</span>
              <span className={packagePct >= 80 ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-amber-600 dark:text-amber-400 font-semibold"}>{packagePct}% complete</span>
            </div>
            <Progress value={packagePct} className="h-2" />
            <p className="text-xs text-muted-foreground">{packageSections.filter(s => s.status === "incomplete").length} sections need attention before this package is examination-ready</p>
          </div>

          <div className="space-y-2">
            {packageSections.map((section) => (
              <div key={section.name} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/30">
                {section.status === "ready"
                  ? <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  : <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{section.name}</p>
                  <p className="text-xs text-muted-foreground">{section.desc}</p>
                </div>
                {section.status === "incomplete" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] shrink-0 gap-1"
                    onClick={() => toast({ title: "Evidence upload opened", description: section.desc })}
                  >
                    <FilePlus className="h-3 w-3" />Resolve
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={onClose} className="sm:flex-1">Close</Button>
          <Button
            className="sm:flex-1 gap-2"
            disabled={packageSections.some(s => s.status === "incomplete")}
            onClick={() => { toast({ title: "Package compiled", description: "Your FinCEN Examination Package has been saved to the Evidence Vault. Download from there to share with your examiner." }); onClose(); }}
          >
            <Download className="h-4 w-4" />Compile Complete Package
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AmlProgram() {
  const { toast } = useToast();
  const [selectedPillar, setSelectedPillar] = useState<AmlPillar | null>(null);
  const [packageOpen, setPackageOpen] = useState(false);
  const overallScore = Math.round(amlPillars.reduce((sum, p) => sum + (p.evidence / p.required) * 100, 0) / amlPillars.length);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">BSA / FinCEN AML Program</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Build your five-pillar AML program. Each pillar is yours to own and manage — Halogate tracks evidence coverage and tells you exactly what's missing before your examiner does.</p>
        </div>
        <Button
          className="gap-2 shrink-0"
          onClick={() => setPackageOpen(true)}
          data-testid="button-build-examination-package"
        >
          <Package className="h-4 w-4" />
          Build Examination Package
        </Button>
      </div>

      <PillarGapDialog pillar={selectedPillar} open={!!selectedPillar} onClose={() => setSelectedPillar(null)} />
      <ExaminationPackageDialog open={packageOpen} onClose={() => setPackageOpen(false)} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1" data-testid="card-aml-score">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-2">
            <div className={`text-4xl font-bold ${overallScore >= 80 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>{overallScore}%</div>
            <div className="text-sm text-muted-foreground">Program Readiness Score</div>
            <Progress value={overallScore} className="w-full h-2 mt-2" data-testid="progress-aml-overall" />
            <Button
              size="sm"
              variant="outline"
              className="mt-2 gap-1 text-xs w-full"
              onClick={() => setPackageOpen(true)}
              data-testid="button-examination-package-score"
            >
              <ChevronRight className="h-3 w-3" />View Examination Package
            </Button>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Five-Pillar Program — Evidence Coverage</CardTitle>
            <CardDescription>Click any pillar to see gaps and required documents.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {amlPillars.map((pillar) => {
              const pct = Math.round((pillar.evidence / pillar.required) * 100);
              return (
                <div key={pillar.id} className="space-y-1" data-testid={`card-aml-pillar-${pillar.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      {pillar.status === "complete"
                        ? <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        : <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />}
                      <span className="text-sm font-medium truncate">{pillar.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">{pillar.evidence}/{pillar.required}</span>
                      {pillar.status !== "complete" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 text-[10px] px-2 gap-1"
                          onClick={() => setSelectedPillar(pillar)}
                          data-testid={`button-aml-resolve-${pillar.id}`}
                        >
                          <Folder className="h-3 w-3" />
                          {pillar.gaps.length} gap{pillar.gaps.length !== 1 ? "s" : ""}
                        </Button>
                      )}
                    </div>
                  </div>
                  <Progress value={pct} className="h-1.5" data-testid={`progress-aml-${pillar.id}`} />
                  <p className="text-[10px] text-muted-foreground">Owner: {pillar.owner}</p>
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
            <CardDescription>Run a manual screen against the OFAC SDN list. Your team reviews and acts on all results.</CardDescription>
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
              onClick={() => toast({ title: "Sanctions screen initiated", description: "Screening all active wallet addresses against the current OFAC SDN list." })}
              data-testid="button-run-ofac-screen"
            >
              <Search className="h-4 w-4" />
              Screen All Wallets Now
            </Button>
            <p className="text-[10px] text-muted-foreground">Manual only. Your compliance team reviews and resolves all matches. Each screening is logged to your audit trail.</p>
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
              <span className="font-medium text-amber-600 dark:text-amber-400">18 days remaining</span>
            </div>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => toast({ title: "Opening FinCEN E-Filing", description: "SARs must be submitted directly through FinCEN's BSA E-Filing system." })}
              data-testid="button-sar-filing"
            >
              <ExternalLink className="h-4 w-4" />
              Open FinCEN E-Filing
            </Button>
            <p className="text-[10px] text-muted-foreground">Halogate tracks SAR activity. Actual filing happens in FinCEN's system — we log but never file on your behalf.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IrsReporting() {
  const { toast } = useToast();
  const [items, setItems] = useState(irsItems);
  const completedCount = items.filter(i => i.status === "complete").length;
  const inProgressCount = items.filter(i => i.status === "in-progress").length;

  const toggleComplete = (id: string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, status: item.status === "complete" ? "pending" : "complete" as any } : item
    ));
    toast({ title: "Milestone updated", description: "Status saved to your readiness tracker." });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">IRS 1099-DA & CARF Readiness</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Track your preparation milestones and build a filing readiness package for your tax counsel. Mark items complete as you finish them.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={() => toast({ title: "Filing Readiness Package compiled", description: "Your 1099-DA readiness summary has been added to the Evidence Vault for your tax counsel review." })}
          data-testid="button-build-irs-package"
        >
          <Package className="h-4 w-4" />
          Build Filing Readiness Package
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Complete", value: completedCount, color: "text-emerald-600 dark:text-emerald-400" },
          { label: "In Progress", value: inProgressCount, color: "text-blue-600 dark:text-blue-400" },
          { label: "Pending", value: items.length - completedCount - inProgressCount, color: "text-amber-600 dark:text-amber-400" },
        ].map(s => (
          <Card key={s.label}><CardContent className="p-4"><div className={`text-2xl font-bold ${s.color}`}>{s.value}</div><div className="text-sm text-muted-foreground">{s.label}</div></CardContent></Card>
        ))}
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]">Done</TableHead>
              <TableHead>Milestone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Target Date</TableHead>
              <TableHead>Evidence Needed</TableHead>
              <TableHead className="w-[100px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} data-testid={`row-irs-${item.id}`}>
                <TableCell>
                  <button
                    className={`h-4 w-4 rounded border-2 flex items-center justify-center transition-colors ${item.status === "complete" ? "bg-emerald-500 border-emerald-500" : "border-border hover:border-primary"}`}
                    onClick={() => toggleComplete(item.id)}
                    data-testid={`checkbox-irs-${item.id}`}
                    aria-label={`Mark ${item.name} complete`}
                  >
                    {item.status === "complete" && <CheckCircle2 className="h-3 w-3 text-white" />}
                  </button>
                </TableCell>
                <TableCell className={`font-medium text-sm ${item.status === "complete" ? "line-through text-muted-foreground" : ""}`}>{item.name}</TableCell>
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
                <TableCell className="text-xs text-muted-foreground max-w-[160px] truncate">{item.evidenceNeeded}</TableCell>
                <TableCell>
                  {item.status !== "complete" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs gap-1"
                      onClick={() => toast({ title: "Evidence upload opened", description: `Required: ${item.evidenceNeeded}` })}
                      data-testid={`button-irs-add-evidence-${item.id}`}
                    >
                      <FilePlus className="h-3 w-3" />Add
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">1099-DA rules apply to custodial brokers for 2025 transactions. CARF cross-border reporting may apply separately. Consult your tax counsel to confirm your specific filing obligations before using any output from this tracker.</p>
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
      setResults({ security: 65, commodity: 35, summary: `Based on the Howey Test criteria and publicly available FIT21 guidance, "${assetName}" shows characteristics more consistent with an investment contract (security). This preliminary analysis is for discussion with your legal counsel — it is not a determination.` });
      setAssessing(false);
    }, 1200);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold">SEC / CFTC Asset Classification</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Run a Howey Test self-assessment to prepare for discussion with your securities counsel. The output is a Self-Assessment Report your legal team can work from — not a legal determination.</p>
      </div>

      <Card className="border-amber-500/20 bg-amber-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground"><strong className="text-foreground">Important:</strong> This tool generates a self-assessment to support your legal team's analysis. It does not constitute legal or regulatory advice, and Halogate does not make jurisdictional determinations on behalf of SEC or CFTC. Your qualified legal counsel must reach their own independent conclusions.</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Self-Assessment Tool</CardTitle>
            <CardDescription>Enter a digital asset name for a preliminary Howey Test analysis.</CardDescription>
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
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => toast({ title: "Self-Assessment Report saved", description: "Added to Evidence Vault for your legal team's review." })}
                    data-testid="button-save-classification-report"
                  >
                    <Download className="h-4 w-4" />
                    Save to Evidence Vault
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => toast({ title: "Legal review task created", description: "Your securities counsel has been assigned this asset for formal review." })}
                    data-testid="button-assign-legal-review"
                  >
                    <UserCheck className="h-4 w-4" />
                    Assign for Legal Review
                  </Button>
                </div>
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
              <p className="text-xs text-muted-foreground">Build audit packages, track licenses, and manage your US regulatory program</p>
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
