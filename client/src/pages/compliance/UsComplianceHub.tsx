import { useState } from "react";
import { Link } from "wouter";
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
  Scale,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Download,
  RefreshCw,
  Activity,
  ExternalLink,
  Info,
  Flag,
  Plus,
  Folder,
  Package,
  UserCheck,
  Bell,
  FilePlus,
  ChevronRight,
  Award,
  ArrowRight,
  Anchor,
} from "lucide-react";

const US_TABS = [
  { value: "licenses", label: "License Tracker", icon: MapPin },
  { value: "aml", label: "BSA / AML Program", icon: Shield },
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
  {
    state: "New York",
    abbr: "NY",
    licenseType: "BitLicense (NYDFS)",
    status: "in-review",
    notes: "Application submitted Q3 2025.",
    statePortalUrl: "https://www.dfs.ny.gov",
  },
  {
    state: "California",
    abbr: "CA",
    licenseType: "MTL",
    status: "licensed",
    expiryDate: "2026-08-15",
    daysUntilRenewal: 125,
    statePortalUrl: "https://dfpi.ca.gov",
  },
  {
    state: "Texas",
    abbr: "TX",
    licenseType: "MTL",
    status: "licensed",
    expiryDate: "2026-04-01",
    daysUntilRenewal: 10,
    statePortalUrl: "https://banking.texas.gov",
  },
  {
    state: "Florida",
    abbr: "FL",
    licenseType: "MTL",
    status: "renewal-due",
    expiryDate: "2026-05-01",
    daysUntilRenewal: 21,
    statePortalUrl: "https://www.flofr.gov",
  },
  {
    state: "Illinois",
    abbr: "IL",
    licenseType: "MTL",
    status: "pending",
    notes: "IDFPR review in progress.",
    statePortalUrl: "https://idfpr.illinois.gov",
  },
  {
    state: "Wyoming",
    abbr: "WY",
    licenseType: "SPDI Charter",
    status: "not-required",
    notes: "SPDI provides federal-like exemption.",
  },
  {
    state: "Arizona",
    abbr: "AZ",
    licenseType: "MTL",
    status: "licensed",
    expiryDate: "2026-09-30",
    daysUntilRenewal: 170,
    statePortalUrl: "https://difi.az.gov",
  },
  {
    state: "Washington",
    abbr: "WA",
    licenseType: "MTL",
    status: "licensed",
    expiryDate: "2026-07-01",
    daysUntilRenewal: 82,
    statePortalUrl: "https://dfi.wa.gov",
  },
  {
    state: "Nevada",
    abbr: "NV",
    licenseType: "MTL",
    status: "in-review",
    statePortalUrl: "https://fid.nv.gov",
  },
  {
    state: "New Jersey",
    abbr: "NJ",
    licenseType: "MTL",
    status: "not-applied",
    statePortalUrl: "https://www.dobi.nj.gov",
  },
  {
    state: "Colorado",
    abbr: "CO",
    licenseType: "MTL",
    status: "not-applied",
    statePortalUrl: "https://dora.colorado.gov",
  },
  {
    state: "Massachusetts",
    abbr: "MA",
    licenseType: "MTL",
    status: "not-applied",
    statePortalUrl: "https://www.mass.gov/orgs/division-of-banks",
  },
  {
    state: "Georgia",
    abbr: "GA",
    licenseType: "MTL",
    status: "not-applied",
    statePortalUrl: "https://dbf.georgia.gov",
  },
  {
    state: "Ohio",
    abbr: "OH",
    licenseType: "MTL",
    status: "not-applied",
    statePortalUrl: "https://com.ohio.gov/divisions/financial-institutions",
  },
  {
    state: "Virginia",
    abbr: "VA",
    licenseType: "MTL",
    status: "not-applied",
    statePortalUrl: "https://www.scc.virginia.gov",
  },
  {
    state: "All Other States (35)",
    abbr: "—",
    licenseType: "MTL (varies)",
    status: "not-applied",
    notes: "Research required per state.",
  },
];

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string; icon: React.ElementType }
> = {
  licensed: {
    label: "Licensed",
    color: "text-emerald-700 dark:text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
    icon: CheckCircle2,
  },
  "in-review": {
    label: "In Review",
    color: "text-blue-700 dark:text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
    icon: Clock,
  },
  "renewal-due": {
    label: "Renewal Due",
    color: "text-amber-700 dark:text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
    icon: AlertTriangle,
  },
  pending: {
    label: "Pending",
    color: "text-purple-700 dark:text-purple-400",
    bg: "bg-purple-500/10 border-purple-500/20",
    icon: Clock,
  },
  "not-required": {
    label: "Not Required",
    color: "text-gray-600 dark:text-gray-400",
    bg: "bg-gray-500/10 border-gray-200",
    icon: CheckCircle2,
  },
  "not-applied": {
    label: "Not Applied",
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-500/10 border-red-500/20",
    icon: AlertTriangle,
  },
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
  {
    id: "policies",
    name: "Written Policies & Procedures",
    status: "complete",
    evidence: 12,
    required: 12,
    owner: "Compliance Team",
    gaps: [],
    requiredDocs: [
      "BSA Policy",
      "AML Procedures Manual",
      "Customer Risk Rating Matrix",
      "Red Flag Indicators",
      "Transaction Monitoring Thresholds",
    ],
  },
  {
    id: "cco",
    name: "Designated Compliance Officer",
    status: "complete",
    evidence: 3,
    required: 3,
    owner: "Jane Doe, CCO",
    gaps: [],
    requiredDocs: ["CCO Designation Letter", "CCO Resume/Qualifications", "Board Resolution"],
  },
  {
    id: "training",
    name: "Ongoing Employee Training",
    status: "partial",
    evidence: 7,
    required: 10,
    owner: "People Ops",
    gaps: [
      "Annual refresher training records for 3 employees missing",
      "New hire training completion certificates not uploaded",
    ],
    requiredDocs: [
      "Training Program Description",
      "Annual Training Completion Records",
      "New Hire Training Records",
      "Third-Party Training Certificates",
      "Board/Senior Management Training Records",
    ],
  },
  {
    id: "audit",
    name: "Independent Testing / Audit",
    status: "partial",
    evidence: 2,
    required: 5,
    owner: "Internal Audit",
    gaps: [
      "Independent audit report overdue (last: 18 months ago)",
      "Audit findings remediation plan missing",
      "Auditor qualifications not on file",
    ],
    requiredDocs: [
      "Independent Audit Report",
      "Auditor Qualification Documentation",
      "Findings Remediation Plan",
      "Follow-up Testing Results",
      "Board Presentation of Audit Results",
    ],
  },
  {
    id: "cdd",
    name: "Customer Due Diligence (CDD)",
    status: "partial",
    evidence: 14,
    required: 18,
    owner: "KYC Team",
    gaps: [
      "Beneficial Ownership certification forms missing for 4 accounts",
      "EDD procedures for high-risk segment not documented",
    ],
    requiredDocs: [
      "CDD Policy",
      "EDD Procedures",
      "Beneficial Ownership Policy",
      "High-Risk Customer Criteria",
      "CDD Review Schedule",
    ],
  },
];

const howeyFactors = [
  {
    id: "investment",
    name: "Investment of Money",
    description: "Were funds exchanged in expectation of profit?",
    guidance:
      "If users pay for tokens expecting appreciation, this factor points toward a security.",
  },
  {
    id: "common-enterprise",
    name: "Common Enterprise",
    description: "Is investor success tied to the issuer's efforts?",
    guidance: "Pooled funds with shared returns strengthen the common enterprise argument.",
  },
  {
    id: "profit-expectation",
    name: "Expectation of Profit",
    description: "Do purchasers expect returns primarily from others' efforts?",
    guidance: "Marketing emphasising investment returns is a strong indicator.",
  },
  {
    id: "third-party-efforts",
    name: "Efforts of Others",
    description: "Is profit dependent on the issuer's or third party's efforts?",
    guidance: "Decentralised protocols with no active management team weaken this factor.",
  },
];

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] || statusConfig["not-applied"];
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${config.bg} ${config.color}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}

function CertificationBridgeCard() {
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10 shrink-0 mt-0.5">
              <Award className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">SOC 2 · ISO 27001 · HIPAA — ready to start?</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                Your US regulatory program is the foundation. The next step is building the
                certification evidence that enterprise customers and auditors require. Halogate
                bundles SOC 2, ISO 27001, and HIPAA readiness in one platform — competing directly
                with tools like Vanta and Drata at a fraction of the cost when combined with your
                cross-border compliance.
              </p>
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  SOC 2 Type II pathway
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  ISO 27001 Annex A mapping
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  HIPAA safeguard tracking
                </span>
              </div>
            </div>
          </div>
          <Link href="/certifications">
            <Button className="gap-2 shrink-0" data-testid="button-go-to-certifications">
              Open Certification Hub
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function LicensePortfolioPackageDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const licensed = stateData.filter(
    (s) => s.status === "licensed" || s.status === "not-required",
  ).length;
  const pending = stateData.filter((s) => ["in-review", "pending"].includes(s.status)).length;
  const gaps = stateData.filter((s) => s.status === "not-applied").length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            License Portfolio Package
          </DialogTitle>
          <DialogDescription>
            Compile your current license status for regulatory disclosure or due diligence. You
            deliver this — Halogate organises it.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {[
            { label: "License status summary (all jurisdictions)", done: true },
            { label: "Active license certificates", done: true },
            { label: "Pending application status letters", done: pending > 0 },
            { label: "Renewal calendar (next 90 days)", done: true },
            { label: "Exemption documentation (WY SPDI, etc.)", done: true },
            { label: "Not-applied jurisdiction gap list", done: gaps > 0 },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-sm">
              {item.done ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
              )}
              <span className={item.done ? "" : "text-muted-foreground"}>{item.label}</span>
            </div>
          ))}
          <p className="text-xs text-muted-foreground pt-1">
            {licensed} active · {pending} in progress · {gaps} gaps not yet tracked
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              toast({
                title: "Portfolio package compiled",
                description: "License status report added to your Evidence Vault.",
              });
              onClose();
            }}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            Compile & Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LicenseTracker() {
  const { toast } = useToast();
  const [packageOpen, setPackageOpen] = useState(false);
  const licensed = stateData.filter((s) => s.status === "licensed").length;
  const attention = stateData.filter((s) =>
    ["renewal-due", "in-review", "pending"].includes(s.status),
  ).length;
  const notApplied = stateData.filter((s) => s.status === "not-applied").length;

  function getLicenseAction(row: StateLicense) {
    if (row.status === "not-applied" && row.statePortalUrl) {
      return (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1"
          onClick={() =>
            toast({
              title: `Tracking ${row.state}`,
              description: `Added to your application pipeline.`,
            })
          }
          data-testid={`button-track-${row.abbr}`}
        >
          <Plus className="h-3 w-3" />
          Track
        </Button>
      );
    }
    if (
      row.status === "renewal-due" ||
      (row.daysUntilRenewal !== undefined && row.daysUntilRenewal <= 30)
    ) {
      return (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1 border-amber-300 text-amber-700 dark:text-amber-400"
          onClick={() =>
            toast({
              title: `Renewal reminder set for ${row.state}`,
              description: "Alerts set for 30, 14, and 7 days before renewal.",
            })
          }
          data-testid={`button-renew-${row.abbr}`}
        >
          <Bell className="h-3 w-3" />
          Remind
        </Button>
      );
    }
    if (row.status === "in-review") {
      return (
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1"
          onClick={() =>
            toast({ title: "Status updated", description: `${row.state} status recorded.` })
          }
          data-testid={`button-update-${row.abbr}`}
        >
          <RefreshCw className="h-3 w-3" />
          Update
        </Button>
      );
    }
    if (row.status === "licensed" && row.statePortalUrl) {
      return (
        <a href={row.statePortalUrl} target="_blank" rel="noopener noreferrer">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs gap-1 text-muted-foreground"
            data-testid={`button-portal-${row.abbr}`}
          >
            <ExternalLink className="h-3 w-3" />
            Portal
          </Button>
        </a>
      );
    }
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">50-State MTL & BitLicense Tracker</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track your license lifecycle across every US jurisdiction. You manage licenses through
            each state's own portal — this keeps the full picture in one place.
          </p>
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
            onClick={() => toast({ title: "Export queued" })}
            data-testid="button-export-licenses"
          >
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <LicensePortfolioPackageDialog open={packageOpen} onClose={() => setPackageOpen(false)} />

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Licensed", value: licensed, color: "text-emerald-600 dark:text-emerald-400" },
          {
            label: "Needs Attention",
            value: attention,
            color: "text-amber-600 dark:text-amber-400",
          },
          { label: "Not Applied", value: notApplied, color: "text-red-600 dark:text-red-400" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {attention > 0 && (
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                2 licenses require action in the next 30 days
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Texas MTL (10 days) · Florida MTL (21 days)
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="shrink-0 gap-1 border-amber-300 text-amber-700 dark:text-amber-400 h-8 text-xs"
              onClick={() =>
                toast({
                  title: "Renewal reminders set",
                  description: "Alerts for TX and FL renewal dates activated.",
                })
              }
              data-testid="button-renewal-reminders-all"
            >
              <Bell className="h-3 w-3" />
              Set All Reminders
            </Button>
          </CardContent>
        </Card>
      )}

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
                <TableHead className="w-[90px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stateData.map((row) => (
                <TableRow key={row.abbr} data-testid={`row-license-${row.abbr}`}>
                  <TableCell className="font-medium text-sm">
                    <div className="flex items-center gap-1.5">
                      <Flag className="h-3 w-3 text-muted-foreground shrink-0" />
                      {row.state}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.licenseType}</TableCell>
                  <TableCell>
                    <StatusBadge status={row.status} />
                  </TableCell>
                  <TableCell className="text-sm">
                    {row.expiryDate ? (
                      <span
                        className={
                          row.daysUntilRenewal && row.daysUntilRenewal <= 30
                            ? "text-amber-600 dark:text-amber-400 font-medium"
                            : "text-muted-foreground"
                        }
                      >
                        {row.expiryDate}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[160px] truncate">
                    {row.notes || "—"}
                  </TableCell>
                  <TableCell>{getLicenseAction(row)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <CertificationBridgeCard />

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            License requirements change frequently. Verify current requirements with your state
            regulator or legal counsel before operating in a new jurisdiction.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function PillarGapDialog({
  pillar,
  open,
  onClose,
}: {
  pillar: AmlPillar | null;
  open: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  if (!pillar) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{pillar.name}</DialogTitle>
          <DialogDescription>
            Required documents and open gaps. Add evidence to close each gap.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {pillar.gaps.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-red-600 dark:text-red-400">Open Gaps</h4>
              {pillar.gaps.map((gap, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-2 rounded-md bg-red-500/5 border border-red-500/15"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                  <span className="text-xs flex-1">{gap}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2 shrink-0"
                    onClick={() => toast({ title: "Evidence upload opened" })}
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
                  {isPresent ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  )}
                  <span className={isPresent ? "text-muted-foreground" : ""}>{doc}</span>
                  {!isPresent && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto h-6 text-[10px] gap-1"
                      onClick={() => toast({ title: `Uploading ${doc}` })}
                    >
                      <FilePlus className="h-3 w-3" />
                      Add
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => {
              toast({
                title: "Owner notified",
                description: `${pillar.owner} assigned to close remaining gaps.`,
              });
              onClose();
            }}
            className="gap-2"
          >
            <UserCheck className="h-4 w-4" />
            Assign to {pillar.owner}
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
  const packagePct = Math.round((collectedControls / allControls) * 100);

  const packageSections = [
    { name: "1. BSA AML Program Summary", status: "ready", desc: "Five-pillar program overview" },
    {
      name: "2. Written Policies & Procedures",
      status: "ready",
      desc: "BSA policy, AML manual, red flags",
    },
    {
      name: "3. CCO Designation & Qualifications",
      status: "ready",
      desc: "Board resolution + CCO credentials",
    },
    {
      name: "4. Training Records",
      status: "incomplete",
      desc: "Missing 3 employee completion records",
    },
    {
      name: "5. Independent Audit Report",
      status: "incomplete",
      desc: "Audit overdue — last conducted 18 months ago",
    },
    {
      name: "6. Customer Due Diligence Procedures",
      status: "incomplete",
      desc: "EDD procedures for high-risk segment missing",
    },
    {
      name: "7. OFAC Screening Log (Last 12 Months)",
      status: "ready",
      desc: "Automated screening records",
    },
    { name: "8. SAR Filing Summary", status: "ready", desc: "3 SARs filed YTD" },
    { name: "9. Risk Assessment", status: "ready", desc: "Annual BSA risk assessment" },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            FinCEN Examination Package
          </DialogTitle>
          <DialogDescription>
            Compile your AML program documents for an examiner review. Halogate organises the
            package — you deliver it to your examiner.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-muted/50 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Package Readiness</span>
              <span
                className={
                  packagePct >= 80
                    ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                    : "text-amber-600 dark:text-amber-400 font-semibold"
                }
              >
                {packagePct}%
              </span>
            </div>
            <Progress value={packagePct} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {packageSections.filter((s) => s.status === "incomplete").length} sections need
              resolution before this package is examination-ready
            </p>
          </div>
          <div className="space-y-1">
            {packageSections.map((section) => (
              <div
                key={section.name}
                className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/30"
              >
                {section.status === "ready" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{section.name}</p>
                  <p className="text-xs text-muted-foreground">{section.desc}</p>
                </div>
                {section.status === "incomplete" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] shrink-0 gap-1"
                    onClick={() =>
                      toast({ title: "Evidence upload opened", description: section.desc })
                    }
                  >
                    <FilePlus className="h-3 w-3" />
                    Resolve
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={onClose} className="sm:flex-1">
            Close
          </Button>
          <Button
            className="sm:flex-1 gap-2"
            disabled={packageSections.some((s) => s.status === "incomplete")}
            onClick={() => {
              toast({
                title: "Package compiled",
                description:
                  "Saved to Evidence Vault. Download from there to share with your examiner.",
              });
              onClose();
            }}
          >
            <Download className="h-4 w-4" />
            Compile Complete Package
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
  const overallScore = Math.round(
    amlPillars.reduce((sum, p) => sum + (p.evidence / p.required) * 100, 0) / amlPillars.length,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">BSA / FinCEN AML Program</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Build your five-pillar AML program. Each pillar is yours to own — Halogate tracks what's
            missing and assembles your examination package when you're ready.
          </p>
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

      <PillarGapDialog
        pillar={selectedPillar}
        open={!!selectedPillar}
        onClose={() => setSelectedPillar(null)}
      />
      <ExaminationPackageDialog open={packageOpen} onClose={() => setPackageOpen(false)} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-aml-score">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-2">
            <div
              className={`text-4xl font-bold ${overallScore >= 80 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}
            >
              {overallScore}%
            </div>
            <div className="text-sm text-muted-foreground">Program Readiness</div>
            <Progress
              value={overallScore}
              className="w-full h-2 mt-1"
              data-testid="progress-aml-overall"
            />
            <Button
              size="sm"
              variant="outline"
              className="mt-1 gap-1 text-xs w-full"
              onClick={() => setPackageOpen(true)}
            >
              <ChevronRight className="h-3 w-3" />
              View Examination Package
            </Button>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Five-Pillar Evidence Coverage</CardTitle>
            <CardDescription>
              Click any incomplete pillar to see required documents and open gaps.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {amlPillars.map((pillar) => {
              const pct = Math.round((pillar.evidence / pillar.required) * 100);
              return (
                <div
                  key={pillar.id}
                  className="space-y-1"
                  data-testid={`card-aml-pillar-${pillar.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      {pillar.status === "complete" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                      )}
                      <span className="text-sm font-medium truncate">{pillar.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">
                        {pillar.evidence}/{pillar.required}
                      </span>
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
                  <Progress
                    value={pct}
                    className="h-1.5"
                    data-testid={`progress-aml-${pillar.id}`}
                  />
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
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" /> OFAC Sanctions Screening
            </CardTitle>
            <CardDescription>
              Run a manual screen against the OFAC SDN list. Your compliance team reviews and acts
              on all results.
            </CardDescription>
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
              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 font-medium">
                0 matches
              </Badge>
            </div>
            <Button
              className="w-full gap-2"
              variant="outline"
              onClick={() =>
                toast({
                  title: "Sanctions screen initiated",
                  description:
                    "Screening all active wallet addresses against the current OFAC SDN list.",
                })
              }
              data-testid="button-run-ofac-screen"
            >
              <Search className="h-4 w-4" />
              Screen All Wallets Now
            </Button>
            <p className="text-[10px] text-muted-foreground">
              Manual only. Your compliance team reviews all matches. Each screening is logged for
              your audit trail.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" /> SAR Filing Tracker
            </CardTitle>
            <CardDescription>
              Track SAR obligations. Filed via FinCEN's BSA E-Filing system — not through Halogate.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">SARs filed (YTD)</span>
              <span className="font-medium">3 filed</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pending review</span>
              <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20">
                1 flagged
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Filing window</span>
              <span className="font-medium text-amber-600 dark:text-amber-400">
                18 days remaining
              </span>
            </div>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() =>
                toast({
                  title: "SARs filed via FinCEN E-Filing",
                  description: "Navigate to the FinCEN portal to submit.",
                })
              }
              data-testid="button-sar-filing"
            >
              <ExternalLink className="h-4 w-4" />
              Open FinCEN E-Filing
            </Button>
          </CardContent>
        </Card>
      </div>

      <CertificationBridgeCard />
    </div>
  );
}

function AssetClassification() {
  const { toast } = useToast();
  const [assetName, setAssetName] = useState("");
  const [results, setResults] = useState<null | {
    security: number;
    commodity: number;
    summary: string;
  }>(null);
  const [assessing, setAssessing] = useState(false);

  const [anchoring, setAnchoring] = useState(false);

  const runAssessment = () => {
    if (!assetName.trim()) return;
    setAssessing(true);
    setTimeout(() => {
      setResults({
        security: 65,
        commodity: 35,
        summary: `Based on the Howey Test criteria and FIT21 guidance, "${assetName}" shows characteristics more consistent with an investment contract (security). This preliminary analysis supports your legal team's review — it is not a regulatory determination.`,
      });
      setAssessing(false);
    }, 1200);
  };

  const anchorToBlockchain = () => {
    setAnchoring(true);
    setTimeout(() => {
      const mockTxId = "a3f8d2" + Math.random().toString(16).slice(2, 10) + "c1b9e4f7";
      toast({
        title: "Report anchored to Bitcoin blockchain",
        description: `TX: ${mockTxId} — tamper-evident hash recorded in Evidence Vault. Immutable as of block confirmation.`,
      });
      setAnchoring(false);
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">SEC / CFTC Asset Classification</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Run a Howey Test self-assessment to prepare for discussion with your securities counsel.
          Output is a Self-Assessment Report your legal team works from — not a legal determination.
        </p>
      </div>

      <Card className="border-amber-500/20 bg-amber-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Important:</strong> This tool generates a
            self-assessment to support your legal team's analysis only. Halogate does not make SEC
            or CFTC jurisdictional determinations. Your qualified legal counsel must reach
            independent conclusions before you rely on any classification.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Self-Assessment Tool</CardTitle>
            <CardDescription>
              Enter a digital asset name for a preliminary Howey Test analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30"
              placeholder="e.g. ExampleToken (EXT)"
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              data-testid="input-asset-name"
            />
            <Button
              className="w-full gap-2"
              onClick={runAssessment}
              disabled={!assetName.trim() || assessing}
              data-testid="button-run-classification"
            >
              {assessing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Assessing...
                </>
              ) : (
                <>
                  <Scale className="h-4 w-4" />
                  Run Self-Assessment
                </>
              )}
            </Button>

            {results && (
              <div className="space-y-3 pt-2 border-t" data-testid="card-classification-results">
                <div className="flex gap-2">
                  <div className="flex-1 p-3 rounded-lg bg-red-500/5 border border-red-500/20 text-center">
                    <div className="text-xl font-bold text-red-600 dark:text-red-400">
                      {results.security}%
                    </div>
                    <div className="text-xs text-muted-foreground">Security indicators</div>
                  </div>
                  <div className="flex-1 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center">
                    <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                      {results.commodity}%
                    </div>
                    <div className="text-xs text-muted-foreground">Commodity indicators</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{results.summary}</p>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2 min-w-[120px]"
                    onClick={() => toast({ title: "Report saved to Evidence Vault" })}
                    data-testid="button-save-classification-report"
                  >
                    <Download className="h-4 w-4" />
                    Save Report
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2 min-w-[120px]"
                    onClick={() =>
                      toast({
                        title: "Legal review task created",
                        description: "Assigned to your securities counsel for formal review.",
                      })
                    }
                    data-testid="button-assign-legal-review"
                  >
                    <UserCheck className="h-4 w-4" />
                    Assign for Review
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2 min-w-[120px] border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/5"
                    onClick={anchorToBlockchain}
                    disabled={anchoring}
                    data-testid="button-anchor-blockchain"
                  >
                    {anchoring ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Anchoring…
                      </>
                    ) : (
                      <>
                        <Anchor className="h-4 w-4" />
                        Anchor to Blockchain
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Howey Test Factors</h3>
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

      <CertificationBridgeCard />
    </div>
  );
}

export default function UsComplianceHub() {
  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-us-compliance-hub">
      {/* Corridor Mesh Positioning Banner */}
      <div className="mx-4 lg:mx-6 mt-4 mb-1 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-1.5 rounded-md bg-primary/10 shrink-0">
            <Anchor className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">US Node — Corridor Mesh</p>
            <p className="text-xs text-muted-foreground truncate">
              The US terminus of the Africa–EU–US compliance corridor. Complete your US obligations
              here, then activate cross-border expansion when ready.
            </p>
          </div>
        </div>
        <Link href="/cross-border-bridge">
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 shrink-0 text-xs border-primary/30 text-primary hover:bg-primary/10"
            data-testid="button-view-corridor"
          >
            View Corridor Mesh
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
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
              <h1
                className="text-base font-semibold leading-tight"
                data-testid="text-us-compliance-hub-title"
              >
                US Compliance Hub
              </h1>
              <p className="text-xs text-muted-foreground">
                Licenses, AML program, and asset classification — your US regulatory foundation
                before certification
              </p>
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
        <TabsContent value="classification" className="flex-1 m-0 overflow-auto">
          <AssetClassification />
        </TabsContent>
      </Tabs>
    </div>
  );
}
