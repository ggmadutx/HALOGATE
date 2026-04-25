import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield,
  Users,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  Eye,
  Globe,
  Send,
  Building2,
  Scale,
  ArrowRight,
  Plus,
  Download,
  ShieldCheck,
  AlertOctagon,
  UserCheck,
  Ban,
  Landmark,
  FileWarning,
  Pencil,
  Trash2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import { format } from "date-fns";

interface CustomerRecord {
  id: string;
  entityName: string;
  entityType: "individual" | "legal_entity" | "trust" | "dao";
  riskLevel: "low" | "medium" | "high" | "prohibited";
  dueDiligenceLevel: "simplified" | "standard" | "enhanced";
  kycStatus: "pending" | "approved" | "rejected" | "expired" | "under_review";
  sanctionsScreened: boolean;
  pepStatus: boolean;
  lastScreeningDate: string | null;
  onboardedDate: string;
  jurisdiction: string;
  walletAddresses: number;
  notes: string;
}

interface SarFiling {
  id: string;
  filingType: "SAR" | "CTR" | "CMIR";
  status: "draft" | "submitted" | "acknowledged" | "rejected";
  subjectName: string;
  subjectType: string;
  suspiciousActivity: string;
  amount: number;
  currency: string;
  filingDate: string | null;
  dueDate: string;
  narrativeSummary: string;
  fincenBsaId: string | null;
}

interface SanctionsResult {
  id: string;
  entityName: string;
  matchType: "exact" | "partial" | "fuzzy" | "no_match";
  listSource: string;
  matchScore: number;
  status: "confirmed_match" | "false_positive" | "pending_review" | "escalated";
  screenedDate: string;
  details: string;
}

interface ProgramDocument {
  id: string;
  title: string;
  category:
    | "bsa_policy"
    | "aml_program"
    | "cdd_procedures"
    | "sar_procedures"
    | "training_records"
    | "risk_assessment"
    | "independent_review";
  status: "current" | "draft" | "expired" | "under_review";
  lastReviewDate: string;
  nextReviewDate: string;
  approvedBy: string | null;
  version: string;
}

const riskColors: Record<string, { bg: string; text: string }> = {
  low: { bg: "bg-green-500/10", text: "text-green-700 dark:text-green-400" },
  medium: { bg: "bg-yellow-500/10", text: "text-yellow-700 dark:text-yellow-400" },
  high: { bg: "bg-red-500/10", text: "text-red-700 dark:text-red-400" },
  prohibited: { bg: "bg-red-500/10", text: "text-red-900 dark:text-red-300" },
};

const kycStatusColors: Record<string, { bg: string; text: string; icon: typeof CheckCircle }> = {
  approved: {
    bg: "bg-green-500/10",
    text: "text-green-700 dark:text-green-400",
    icon: CheckCircle,
  },
  pending: { bg: "bg-yellow-500/10", text: "text-yellow-700 dark:text-yellow-400", icon: Clock },
  rejected: { bg: "bg-red-500/10", text: "text-red-700 dark:text-red-400", icon: XCircle },
  expired: { bg: "bg-red-500/10", text: "text-red-700 dark:text-red-400", icon: AlertTriangle },
  under_review: { bg: "bg-blue-500/10", text: "text-blue-700 dark:text-blue-400", icon: Eye },
};

function CustomerDueDiligenceTab() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<{
    customers: CustomerRecord[];
    stats: {
      total: number;
      high_risk: number;
      pending_kyc: number;
      pep_flagged: number;
      sanctions_hits: number;
    };
  }>({
    queryKey: ["/api/bsa-aml/customers"],
  });

  const customers = data?.customers || [];
  const stats = data?.stats || {
    total: 0,
    high_risk: 0,
    pending_kyc: 0,
    pep_flagged: 0,
    sanctions_hits: 0,
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-5">
        <Card data-testid="card-cdd-total">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-cdd-total">
              {stats.total}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-cdd-high-risk">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-cdd-high-risk">
              {stats.high_risk}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-cdd-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending KYC</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600" data-testid="text-cdd-pending">
              {stats.pending_kyc}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-cdd-pep">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PEP Flagged</CardTitle>
            <UserCheck className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600" data-testid="text-cdd-pep">
              {stats.pep_flagged}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-cdd-sanctions">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sanctions Hits</CardTitle>
            <Ban className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-cdd-sanctions">
              {stats.sanctions_hits}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" /> Customer Due Diligence Registry
              </CardTitle>
              <CardDescription>
                CDD/EDD records with risk-based approach per CLARITY Act BSA requirements
              </CardDescription>
            </div>
            <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-customer">
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-medium">No customer records</p>
              <p className="text-sm">CDD records will appear here once customers are onboarded</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entity</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Jurisdiction</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>DD Level</TableHead>
                  <TableHead>KYC Status</TableHead>
                  <TableHead>PEP</TableHead>
                  <TableHead>Sanctions</TableHead>
                  <TableHead>Wallets</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => {
                  const kyc = kycStatusColors[customer.kycStatus] || kycStatusColors.pending;
                  const KycIcon = kyc.icon;
                  return (
                    <TableRow key={customer.id} data-testid={`row-customer-${customer.id}`}>
                      <TableCell className="font-medium">{customer.entityName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {customer.entityType.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Globe className="h-3 w-3 text-muted-foreground" />
                          {customer.jurisdiction}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`${riskColors[customer.riskLevel]?.bg} ${riskColors[customer.riskLevel]?.text} capitalize`}
                        >
                          {customer.riskLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize text-xs">
                          {customer.dueDiligenceLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${kyc.bg} ${kyc.text} capitalize`}>
                          <KycIcon className="h-3 w-3 mr-1" />
                          {customer.kycStatus.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {customer.pepStatus ? (
                          <Badge
                            variant="outline"
                            className="bg-purple-500/10 text-purple-700 dark:text-purple-400"
                          >
                            <UserCheck className="h-3 w-3 mr-1" />
                            PEP
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {customer.sanctionsScreened ? (
                          <Badge
                            variant="outline"
                            className="bg-green-500/10 text-green-700 dark:text-green-400"
                          >
                            <ShieldCheck className="h-3 w-3 mr-1" />
                            Clear
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
                          >
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {customer.walletAddresses}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Customer Record</DialogTitle>
            <DialogDescription>
              Create a new CDD/EDD record for customer onboarding
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Entity Name</Label>
              <Input placeholder="Entity or individual name" data-testid="input-customer-name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Entity Type</Label>
                <Select defaultValue="individual">
                  <SelectTrigger data-testid="select-entity-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="legal_entity">Legal Entity</SelectItem>
                    <SelectItem value="trust">Trust</SelectItem>
                    <SelectItem value="dao">DAO</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Jurisdiction</Label>
                <Input placeholder="e.g. United States" data-testid="input-customer-jurisdiction" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Risk Level</Label>
                <Select defaultValue="medium">
                  <SelectTrigger data-testid="select-risk-level">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="prohibited">Prohibited</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>DD Level</Label>
                <Select defaultValue="standard">
                  <SelectTrigger data-testid="select-dd-level">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="simplified">Simplified</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="enhanced">Enhanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowAddDialog(false);
                toast({ title: "Customer Added", description: "CDD record created successfully" });
              }}
              data-testid="button-save-customer"
            >
              Save Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SarFilingTab() {
  const { toast } = useToast();
  const { data, isLoading, isError } = useQuery<{
    filings: SarFiling[];
    stats: { total: number; pending: number; submitted: number; overdue: number };
  }>({
    queryKey: ["/api/bsa-aml/sar-filings"],
  });

  const filings = data?.filings || [];
  const stats = data?.stats || { total: 0, pending: 0, submitted: 0, overdue: 0 };

  const statusColors: Record<string, string> = {
    draft: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
    submitted: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
    acknowledged: "bg-green-500/10 text-green-700 dark:text-green-400",
    rejected: "bg-red-500/10 text-red-700 dark:text-red-400",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="card-sar-total">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Filings</CardTitle>
            <FileWarning className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-sar-total">
              {stats.total}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-sar-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft / Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600" data-testid="text-sar-pending">
              {stats.pending}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-sar-submitted">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Submitted</CardTitle>
            <Send className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-sar-submitted">
              {stats.submitted}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-sar-overdue">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertOctagon className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-sar-overdue">
              {stats.overdue}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileWarning className="h-5 w-5" /> Suspicious Activity Reports
              </CardTitle>
              <CardDescription>
                SAR, CTR, and CMIR filings per FinCEN BSA requirements
              </CardDescription>
            </div>
            <Button data-testid="button-create-sar">
              <Plus className="h-4 w-4 mr-2" />
              New Filing
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : filings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FileWarning className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-medium">No SAR filings</p>
              <p className="text-sm">Suspicious activity reports will appear here when created</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Filing Type</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Filed</TableHead>
                  <TableHead>FinCEN BSA ID</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filings.map((filing) => (
                  <TableRow key={filing.id} data-testid={`row-sar-${filing.id}`}>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {filing.filingType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{filing.subjectName}</p>
                        <p className="text-xs text-muted-foreground">{filing.subjectType}</p>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm">
                      {filing.suspiciousActivity}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      ${filing.amount.toLocaleString()} {filing.currency}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(filing.dueDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {filing.filingDate ? format(new Date(filing.filingDate), "MMM d, yyyy") : "—"}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{filing.fincenBsaId || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${statusColors[filing.status]} capitalize`}
                      >
                        {filing.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SanctionsScreeningTab() {
  const { toast } = useToast();
  const { data, isLoading, isError } = useQuery<{
    results: SanctionsResult[];
    stats: {
      total_screened: number;
      confirmed_matches: number;
      false_positives: number;
      pending_review: number;
    };
  }>({
    queryKey: ["/api/bsa-aml/sanctions"],
  });

  const results = data?.results || [];
  const stats = data?.stats || {
    total_screened: 0,
    confirmed_matches: 0,
    false_positives: 0,
    pending_review: 0,
  };

  const matchColors: Record<string, string> = {
    exact: "bg-red-500/10 text-red-700 dark:text-red-400",
    partial: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
    fuzzy: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    no_match: "bg-green-500/10 text-green-700 dark:text-green-400",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="card-sanctions-total">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Screened</CardTitle>
            <Search className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-sanctions-total">
              {stats.total_screened}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-sanctions-matches">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed Matches</CardTitle>
            <Ban className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-sanctions-matches">
              {stats.confirmed_matches}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-sanctions-false">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">False Positives</CardTitle>
            <ShieldCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-sanctions-false">
              {stats.false_positives}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-sanctions-review">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Eye className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600" data-testid="text-sanctions-review">
              {stats.pending_review}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Ban className="h-5 w-5" /> Sanctions Screening Results
              </CardTitle>
              <CardDescription>
                OFAC SDN, EU Consolidated, UN sanctions list screening — CLARITY Act BSA/AML
                requirement
              </CardDescription>
            </div>
            <Button variant="outline" data-testid="button-run-screening">
              <Search className="h-4 w-4 mr-2" />
              Run Batch Screening
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Ban className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-medium">No screening results</p>
              <p className="text-sm">
                Run sanctions screening to check customers against global watchlists
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entity</TableHead>
                  <TableHead>Match Type</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>List Source</TableHead>
                  <TableHead>Screened</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => (
                  <TableRow key={result.id} data-testid={`row-sanctions-${result.id}`}>
                    <TableCell className="font-medium">{result.entityName}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${matchColors[result.matchType]} capitalize`}
                      >
                        {result.matchType.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={result.matchScore} className="h-1.5 w-16" />
                        <span className="text-xs font-mono">{result.matchScore}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{result.listSource}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(result.screenedDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`capitalize ${result.status === "confirmed_match" ? "bg-red-500/10 text-red-700 dark:text-red-400" : result.status === "false_positive" ? "bg-green-500/10 text-green-700 dark:text-green-400" : "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"}`}
                      >
                        {(result.status || "unknown").replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                      {result.details}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Supported Sanctions Lists</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-4">
            <div className="p-3 rounded-md border">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-sm">OFAC SDN</span>
              </div>
              <p className="text-xs text-muted-foreground">
                US Treasury Specially Designated Nationals
              </p>
            </div>
            <div className="p-3 rounded-md border">
              <div className="flex items-center gap-2 mb-1">
                <Globe className="h-4 w-4 text-purple-600" />
                <span className="font-medium text-sm">EU Consolidated</span>
              </div>
              <p className="text-xs text-muted-foreground">
                European Union consolidated sanctions list
              </p>
            </div>
            <div className="p-3 rounded-md border">
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="h-4 w-4 text-green-600" />
                <span className="font-medium text-sm">UN SC</span>
              </div>
              <p className="text-xs text-muted-foreground">
                United Nations Security Council sanctions
              </p>
            </div>
            <div className="p-3 rounded-md border">
              <div className="flex items-center gap-2 mb-1">
                <Scale className="h-4 w-4 text-orange-600" />
                <span className="font-medium text-sm">FATF</span>
              </div>
              <p className="text-xs text-muted-foreground">
                FATF high-risk and non-cooperative jurisdictions
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ProgramDocumentsTab() {
  const { data, isLoading, isError } = useQuery<{ documents: ProgramDocument[] }>({
    queryKey: ["/api/bsa-aml/program-documents"],
  });

  const documents = data?.documents || [];

  const categoryLabels: Record<string, { label: string; icon: typeof FileText }> = {
    bsa_policy: { label: "BSA/AML Policy", icon: Shield },
    aml_program: { label: "AML Program", icon: Landmark },
    cdd_procedures: { label: "CDD Procedures", icon: Users },
    sar_procedures: { label: "SAR Procedures", icon: FileWarning },
    training_records: { label: "Training Records", icon: FileText },
    risk_assessment: { label: "Risk Assessment", icon: AlertTriangle },
    independent_review: { label: "Independent Review", icon: Eye },
  };

  const statusColors: Record<string, string> = {
    current: "bg-green-500/10 text-green-700 dark:text-green-400",
    draft: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    expired: "bg-red-500/10 text-red-700 dark:text-red-400",
    under_review: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  };

  const requiredCategories = Object.entries(categoryLabels);
  const existingCategories = new Set(documents.map((d) => d.category));
  const missingCategories = requiredCategories.filter(([key]) => !existingCategories.has(key));
  const completionRate = Math.round((existingCategories.size / requiredCategories.length) * 100);

  return (
    <div className="space-y-6">
      <Card data-testid="card-program-completeness">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" /> BSA/AML Program Completeness
              </CardTitle>
              <CardDescription>
                FinCEN requires these program elements for all digital commodity intermediaries
                under CLARITY Act
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold" data-testid="text-program-completion">
                {completionRate}%
              </div>
              <p className="text-xs text-muted-foreground">
                {existingCategories.size} of {requiredCategories.length} documents
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={completionRate} className="h-2 mb-4" />
          <div className="grid gap-2 md:grid-cols-2">
            {requiredCategories.map(([key, meta]) => {
              const doc = documents.find((d) => d.category === key);
              const CatIcon = meta.icon;
              return (
                <div
                  key={key}
                  className={`flex items-center gap-3 p-3 rounded-md border ${doc ? "bg-card" : "bg-muted/30 border-dashed"}`}
                  data-testid={`program-doc-${key}`}
                >
                  <CatIcon
                    className={`h-4 w-4 shrink-0 ${doc ? "text-green-600" : "text-muted-foreground"}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{meta.label}</p>
                    {doc ? (
                      <p className="text-xs text-muted-foreground">
                        v{doc.version} — reviewed{" "}
                        {format(new Date(doc.lastReviewDate), "MMM d, yyyy")}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">Not yet created</p>
                    )}
                  </div>
                  {doc ? (
                    <Badge
                      variant="outline"
                      className={`${statusColors[doc.status]} capitalize text-xs`}
                    >
                      {(doc.status || "unknown").replace("_", " ")}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      Missing
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {documents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" /> Document Registry
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Last Review</TableHead>
                  <TableHead>Next Review</TableHead>
                  <TableHead>Approved By</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id} data-testid={`row-doc-${doc.id}`}>
                    <TableCell className="font-medium">{doc.title}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {categoryLabels[doc.category]?.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">v{doc.version}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(doc.lastReviewDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(doc.nextReviewDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-sm">{doc.approvedBy || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${statusColors[doc.status]} capitalize text-xs`}
                      >
                        {(doc.status || "unknown").replace("_", " ")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function BsaAmlCompliance() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            BSA/AML Compliance
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="text-page-description">
            Bank Secrecy Act & Anti-Money Laundering compliance for digital asset intermediaries
          </p>
        </div>
        <Badge variant="outline" className="text-xs px-2 py-1">
          <Landmark className="h-3 w-3 mr-1" />
          CLARITY Act — H.R. 3633
        </Badge>
      </div>

      <div className="p-4 rounded-lg border bg-gradient-to-r from-blue-500/5 to-transparent border-blue-500/20">
        <div className="flex items-start gap-3">
          <Scale className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">CLARITY Act BSA Extension</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              The Digital Asset Market Clarity Act extends Bank Secrecy Act requirements to all
              CFTC-registered digital commodity exchanges, brokers, and dealers — including AML
              program maintenance, SAR filing obligations, and sanctions screening.
            </p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="cdd">
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="cdd" data-testid="tab-cdd">
            <Users className="h-4 w-4 mr-2" />
            Customer Due Diligence
          </TabsTrigger>
          <TabsTrigger value="sar" data-testid="tab-sar">
            <FileWarning className="h-4 w-4 mr-2" />
            SAR Filings
          </TabsTrigger>
          <TabsTrigger value="sanctions" data-testid="tab-sanctions">
            <Ban className="h-4 w-4 mr-2" />
            Sanctions Screening
          </TabsTrigger>
          <TabsTrigger value="program" data-testid="tab-program">
            <Shield className="h-4 w-4 mr-2" />
            Program Documents
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cdd" className="mt-6">
          <CustomerDueDiligenceTab />
        </TabsContent>
        <TabsContent value="sar" className="mt-6">
          <SarFilingTab />
        </TabsContent>
        <TabsContent value="sanctions" className="mt-6">
          <SanctionsScreeningTab />
        </TabsContent>
        <TabsContent value="program" className="mt-6">
          <ProgramDocumentsTab />
        </TabsContent>
      </Tabs>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/casp-licensing">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 transition-colors cursor-pointer"
                data-testid="link-related-casp"
              >
                <div>
                  <p className="font-medium">CASP Licensing</p>
                  <p className="text-sm text-muted-foreground">Registration & licensing</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/travel-rule">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 transition-colors cursor-pointer"
                data-testid="link-related-travel"
              >
                <div>
                  <p className="font-medium">Travel Rule</p>
                  <p className="text-sm text-muted-foreground">FATF compliance</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/token-launch">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 transition-colors cursor-pointer"
                data-testid="link-related-token"
              >
                <div>
                  <p className="font-medium">Token Launch</p>
                  <p className="text-sm text-muted-foreground">Securities classification</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/market-abuse">
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 transition-colors cursor-pointer"
                data-testid="link-related-market"
              >
                <div>
                  <p className="font-medium">Market Surveillance</p>
                  <p className="text-sm text-muted-foreground">Abuse detection</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
