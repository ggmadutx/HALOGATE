import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Building2,
  Shield,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Users,
  Calculator,
  Globe,
  Timer,
  FileCheck,
  Landmark,
  ArrowRight,
  Send,
  Network,
  Calendar,
  MapPin,
  FileText,
  Percent,
  Plus,
  Pencil,
  Trash2,
  Download,
  BookOpen,
  ShieldCheck,
  RefreshCw,
  Scale,
  Gavel,
  Flag,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface License {
  id: string;
  jurisdiction: string;
  countryCode: string;
  status: "active" | "pending" | "transitional" | "expired" | "revoked";
  capitalCompliance: number;
  passportingStatus: "enabled" | "pending" | "not_applicable";
  grantedDate: string | null;
  expiryDate: string | null;
  transitionalDeadline: string | null;
  licenseType: string;
}

interface FitProperAssessment {
  id: string;
  personName: string;
  role: string;
  status: "pending" | "in_progress" | "approved" | "rejected";
  submittedAt: string;
  completedAt: string | null;
  assessmentScore: number | null;
}

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  pending: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  transitional: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
  },
  expired: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  revoked: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  in_progress: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
  },
  approved: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  rejected: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  enabled: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  not_applicable: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
  },
  connected: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  submitted: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  not_started: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
  },
  low: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  medium: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  high: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

function StatusBadge({ status }: { status: string | undefined }) {
  const safeStatus = status || "pending";
  const colors = STATUS_COLORS[safeStatus] || STATUS_COLORS.pending;
  const getIcon = () => {
    switch (safeStatus) {
      case "active":
      case "approved":
      case "enabled":
      case "connected":
      case "low":
        return <CheckCircle className="h-3 w-3 mr-1" />;
      case "pending":
      case "submitted":
        return <Clock className="h-3 w-3 mr-1" />;
      case "transitional":
      case "in_progress":
      case "medium":
        return <Timer className="h-3 w-3 mr-1" />;
      case "expired":
      case "revoked":
      case "rejected":
      case "high":
        return <XCircle className="h-3 w-3 mr-1" />;
      case "not_started":
      case "not_applicable":
        return <Clock className="h-3 w-3 mr-1" />;
      default:
        return <AlertTriangle className="h-3 w-3 mr-1" />;
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} capitalize`}
      data-testid={`badge-status-${safeStatus}`}
    >
      {" "}
      {getIcon()}
      {safeStatus.replace(/_/g, " ")}
    </Badge>
  );
}

function CountdownTimer({ deadline }: { deadline: string }) {
  const daysRemaining = differenceInDays(new Date(deadline), new Date());
  const isUrgent = daysRemaining <= 30;
  const isWarning = daysRemaining <= 90;

  return (
    <div
      className={`flex items-center gap-2 ${isUrgent ? "text-red-600 dark:text-red-400" : isWarning ? "text-yellow-600 dark:text-yellow-400" : "text-muted-foreground"}`}
    >
      {" "}
      <Timer className="h-4 w-4" />{" "}
      <span className="font-medium">
        {" "}
        {daysRemaining > 0 ? `${daysRemaining} days remaining` : "Deadline passed"}
      </span>{" "}
    </div>
  );
}

interface OrderBookRecord {
  id: number;
  recordType: string;
  orderId: string;
  tradeId: string | null;
  dti: string;
  dtiName: string | null;
  tradingPairBase: string | null;
  tradingPairQuote: string | null;
  clientLei: string | null;
  clientName: string | null;
  clientType: string | null;
  side: string;
  orderType: string;
  price: string | null;
  quantity: string;
  executedQuantity: string | null;
  executedPrice: string | null;
  currency: string | null;
  orderStatus: string;
  orderTimestamp: string;
  executionTimestamp: string | null;
  cancellationTimestamp: string | null;
  venue: string | null;
  venueProductCode: string | null;
  sequenceNumber: number | null;
  validationStatus: string | null;
  validationErrors: string[] | null;
  esmaSchemaVersion: string | null;
  reportingPeriod: string | null;
  submittedToNca: boolean;
}

interface OrderBookStats {
  totalRecords: number;
  orders: number;
  trades: number;
  validated: number;
  pendingValidation: number;
  failed: number;
  submittedToNca: number;
  validationRate: number;
}

function UsRegistrationTab() {
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newReg, setNewReg] = useState({
    entityName: "",
    regulatoryBody: "CFTC" as "CFTC" | "SEC",
    registrationType: "cftc_provisional" as string,
    notes: "",
  });

  interface UsRegistration {
    id: string;
    registrationType: "cftc_provisional" | "sec_ats" | "cftc_full" | "sec_broker_dealer";
    entityName: string;
    status: "not_started" | "application_filed" | "provisional" | "approved" | "denied" | "expired";
    filingDate: string | null;
    provisionalStartDate: string | null;
    provisionalExpiryDate: string | null;
    regulatoryBody: "CFTC" | "SEC";
    registrationNumber: string | null;
    feesPaid: number;
    notes: string;
  }

  const { data, isLoading, isError } = useQuery<{
    registrations: UsRegistration[];
    stats: {
      total: number;
      cftc_active: number;
      sec_active: number;
      provisional: number;
      days_remaining: number;
    };
  }>({
    queryKey: ["/api/casp/us-registration"],
  });

  const registrations = data?.registrations || [];
  const stats = data?.stats || {
    total: 0,
    cftc_active: 0,
    sec_active: 0,
    provisional: 0,
    days_remaining: 90,
  };

  const handleAddRegistration = () => {
    if (!newReg.entityName.trim()) {
      toast({
        title: "Validation Error",
        description: "Entity name is required",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Registration Created",
      description: `${newReg.regulatoryBody} ${newReg.registrationType.replace(/_/g, " ")} registration initiated for ${newReg.entityName}`,
    });
    setIsAddOpen(false);
    setNewReg({
      entityName: "",
      regulatoryBody: "CFTC",
      registrationType: "cftc_provisional",
      notes: "",
    });
  };

  const statusColors: Record<string, string> = {
    not_started: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
    application_filed: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
    provisional: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    approved: "bg-green-500/10 text-green-700 dark:text-green-400",
    denied: "bg-red-500/10 text-red-700 dark:text-red-400",
    expired: "bg-red-500/10 text-red-700 dark:text-red-400",
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-lg border bg-gradient-to-r from-blue-500/5 to-transparent border-blue-500/20">
        <div className="flex items-start gap-3">
          <Scale className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">CLARITY Act — Dual Registration Requirement</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              H.R. 3633 requires digital commodity exchanges to register with the CFTC (provisional
              90-day registration) and notify the SEC for ATS operations. Provisional registration
              allows operations while the full application is being reviewed.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="card-us-reg-total">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
            <Flag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-us-reg-total">
              {stats.total}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-us-reg-cftc">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CFTC Active</CardTitle>
            <Gavel className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-us-reg-cftc">
              {stats.cftc_active}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-us-reg-sec">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SEC Notifications</CardTitle>
            <Scale className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600" data-testid="text-us-reg-sec">
              {stats.sec_active}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-us-reg-provisional">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Provisional (90-Day)</CardTitle>
            <Timer className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div
              className="text-2xl font-bold text-yellow-600"
              data-testid="text-us-reg-provisional"
            >
              {stats.provisional}
            </div>
            {stats.provisional > 0 && (
              <p className="text-xs text-muted-foreground">{stats.days_remaining} days remaining</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5" /> CFTC / SEC Registration Tracker
              </CardTitle>
              <CardDescription>
                Track CFTC provisional registration and SEC ATS notification status per CLARITY Act
              </CardDescription>
            </div>
            <Button data-testid="button-add-us-registration" onClick={() => setIsAddOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Registration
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
          ) : registrations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Flag className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-medium">No US registrations</p>
              <p className="text-sm">CFTC and SEC registration records will appear here</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entity</TableHead>
                  <TableHead>Regulator</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Filed</TableHead>
                  <TableHead>Provisional Expiry</TableHead>
                  <TableHead>Reg Number</TableHead>
                  <TableHead>Fees Paid</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.map((reg) => (
                  <TableRow key={reg.id} data-testid={`row-us-reg-${reg.id}`}>
                    <TableCell className="font-medium">{reg.entityName}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          reg.regulatoryBody === "CFTC"
                            ? "bg-blue-500/10 text-blue-700 dark:text-blue-400"
                            : "bg-purple-500/10 text-purple-700 dark:text-purple-400"
                        }
                      >
                        {reg.regulatoryBody}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm capitalize">
                      {reg.registrationType.replace(/_/g, " ")}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {reg.filingDate ? format(new Date(reg.filingDate), "MMM d, yyyy") : "—"}
                    </TableCell>
                    <TableCell>
                      {reg.provisionalExpiryDate ? (
                        <div className="space-y-1">
                          <span className="text-sm">
                            {format(new Date(reg.provisionalExpiryDate), "MMM d, yyyy")}
                          </span>
                          {differenceInDays(new Date(reg.provisionalExpiryDate), new Date()) >
                            0 && (
                            <p className="text-xs text-yellow-600">
                              {differenceInDays(new Date(reg.provisionalExpiryDate), new Date())}{" "}
                              days left
                            </p>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {reg.registrationNumber || "—"}
                    </TableCell>
                    <TableCell className="text-sm">${reg.feesPaid.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${statusColors[reg.status]} capitalize`}>
                        {(reg.status || "unknown").replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Gavel className="h-4 w-4 text-blue-600" /> CFTC Registration Path
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-md border">
                <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-blue-600">1</span>
                </div>
                <div>
                  <p className="text-sm font-medium">File Provisional Registration</p>
                  <p className="text-xs text-muted-foreground">
                    Submit Form DCO-PR to CFTC — 90-day provisional period begins
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-md border">
                <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-blue-600">2</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Commence Operations</p>
                  <p className="text-xs text-muted-foreground">
                    Begin operations under provisional registration while review is pending
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-md border">
                <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-blue-600">3</span>
                </div>
                <div>
                  <p className="text-sm font-medium">CFTC Review & Approval</p>
                  <p className="text-xs text-muted-foreground">
                    Full registration review — comply with ongoing reporting obligations
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Scale className="h-4 w-4 text-purple-600" /> SEC ATS Notification Path
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-md border">
                <div className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-purple-600">1</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Determine ATS Applicability</p>
                  <p className="text-xs text-muted-foreground">
                    Assess if your platform qualifies as an Alternative Trading System under Reg ATS
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-md border">
                <div className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-purple-600">2</span>
                </div>
                <div>
                  <p className="text-sm font-medium">File Form ATS-N</p>
                  <p className="text-xs text-muted-foreground">
                    Submit ATS-N notification to SEC with operational details
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-md border">
                <div className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-purple-600">3</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Ongoing SEC Reporting</p>
                  <p className="text-xs text-muted-foreground">
                    Maintain quarterly reporting and amendment filings as required
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" /> Add US Registration
            </DialogTitle>
            <DialogDescription>
              Initiate a new CFTC or SEC registration under the CLARITY Act
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reg-entity">Entity Name</Label>
              <Input
                id="reg-entity"
                data-testid="input-reg-entity"
                placeholder="Legal entity name"
                value={newReg.entityName}
                onChange={(e) => setNewReg((p) => ({ ...p, entityName: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Regulatory Body</Label>
              <Select
                value={newReg.regulatoryBody}
                onValueChange={(v: "CFTC" | "SEC") =>
                  setNewReg((p) => ({
                    ...p,
                    regulatoryBody: v,
                    registrationType: v === "CFTC" ? "cftc_provisional" : "sec_ats",
                  }))
                }
              >
                <SelectTrigger data-testid="select-reg-body">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CFTC">CFTC</SelectItem>
                  <SelectItem value="SEC">SEC</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Registration Type</Label>
              <Select
                value={newReg.registrationType}
                onValueChange={(v) => setNewReg((p) => ({ ...p, registrationType: v }))}
              >
                <SelectTrigger data-testid="select-reg-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {newReg.regulatoryBody === "CFTC" ? (
                    <>
                      <SelectItem value="cftc_provisional">
                        Provisional Registration (90-day)
                      </SelectItem>
                      <SelectItem value="cftc_full">Full Registration</SelectItem>
                    </>
                  ) : (
                    <>
                      <SelectItem value="sec_ats">ATS Notification (Form ATS-N)</SelectItem>
                      <SelectItem value="sec_broker_dealer">Broker-Dealer Registration</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-notes">Notes</Label>
              <Input
                id="reg-notes"
                data-testid="input-reg-notes"
                placeholder="Additional notes"
                value={newReg.notes}
                onChange={(e) => setNewReg((p) => ({ ...p, notes: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button data-testid="button-submit-registration" onClick={handleAddRegistration}>
              Create Registration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EsmaOrderBookTab() {
  const { toast } = useToast();
  const {
    data: records,
    isLoading,
    isError,
  } = useQuery<OrderBookRecord[]>({ queryKey: ["/api/casp-esma/order-book"] });
  const { data: stats } = useQuery<OrderBookStats>({
    queryKey: ["/api/casp-esma/order-book/stats"],
  });

  const validateMutation = useMutation({
    mutationFn: async () => apiRequest("POST", "/api/casp-esma/order-book/validate"),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/casp-esma/order-book"] });
      queryClient.invalidateQueries({ queryKey: ["/api/casp-esma/order-book/stats"] });
      toast({
        title: "Validation Complete",
        description: `${data.validated} valid, ${data.failed} failed of ${data.total} records`,
      });
    },
    onError: () => toast({ title: "Validation Failed", variant: "destructive" }),
  });

  const handleExport = async () => {
    try {
      const response = await fetch("/api/casp-esma/order-book/export", { credentials: "include" });
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `esma-order-book-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({
        title: "Export Downloaded",
        description: "ESMA-compliant JSON exported successfully",
      });
    } catch {
      toast({ title: "Export Failed", variant: "destructive" });
    }
  };

  const allRecords = records || [];
  const s = stats || {
    totalRecords: 0,
    orders: 0,
    trades: 0,
    validated: 0,
    pendingValidation: 0,
    failed: 0,
    submittedToNca: 0,
    validationRate: 0,
  };

  const sideColor = (side: string) =>
    side === "buy" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400";
  const validationColor = (status: string | null) => {
    if (status === "valid")
      return "bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400";
    if (status === "failed")
      return "bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400";
    return "bg-yellow-500/10 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400";
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="card-ob-total">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-ob-total">
              {s.totalRecords}
            </div>
            <p className="text-xs text-muted-foreground">
              {s.orders} orders, {s.trades} trades
            </p>
          </CardContent>
        </Card>
        <Card data-testid="card-ob-validated">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Validated</CardTitle>
            <ShieldCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-ob-validated">
              {s.validated}
            </div>
            <p className="text-xs text-muted-foreground">{s.validationRate}% validation rate</p>
          </CardContent>
        </Card>
        <Card data-testid="card-ob-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Validation</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-ob-pending">
              {s.pendingValidation}
            </div>
            <p className="text-xs text-muted-foreground">{s.failed} failed validation</p>
          </CardContent>
        </Card>
        <Card data-testid="card-ob-submitted">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">NCA Submitted</CardTitle>
            <Send className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-ob-submitted">
              {s.submittedToNca}
            </div>
            <p className="text-xs text-muted-foreground">Records submitted to authority</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" /> ESMA Order Book Records
              </CardTitle>
              <CardDescription>
                MiCA Art. 68 record-keeping — ISO 20022 / ISO 24165 (DTI) / ISO 17442 (LEI)
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => validateMutation.mutate()}
                disabled={validateMutation.isPending}
                data-testid="button-validate-ob"
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${validateMutation.isPending ? "animate-spin" : ""}`}
                />
                Validate All
              </Button>
              <Button size="sm" onClick={handleExport} data-testid="button-export-ob">
                <Download className="h-4 w-4 mr-2" />
                Export ESMA JSON
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : allRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <BookOpen className="h-12 w-12 mb-3 opacity-40" />
              <p className="font-medium">No order book records</p>
              <p className="text-sm">
                ESMA order book records will appear here once trading data is imported
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seq</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Instrument (DTI)</TableHead>
                  <TableHead>Pair</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead>Order Type</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Validation</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allRecords.map((r) => (
                  <TableRow key={r.id} data-testid={`row-ob-${r.id}`}>
                    <TableCell className="text-muted-foreground text-xs">
                      {r.sequenceNumber}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          r.recordType === "trade"
                            ? "bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400"
                            : ""
                        }
                      >
                        {r.recordType}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {r.orderId}
                      {r.tradeId && (
                        <>
                          <br />
                          <span className="text-muted-foreground">{r.tradeId}</span>
                        </>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{r.dtiName || r.dti}</div>
                      <div className="text-xs text-muted-foreground font-mono">{r.dti}</div>
                    </TableCell>
                    <TableCell>
                      {r.tradingPairBase && r.tradingPairQuote
                        ? `${r.tradingPairBase}/${r.tradingPairQuote}`
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{r.clientName || "-"}</div>
                      {r.clientLei && (
                        <div className="text-xs text-muted-foreground font-mono">
                          LEI: {r.clientLei}
                        </div>
                      )}
                      {r.clientType && (
                        <Badge variant="outline" className="text-xs mt-0.5">
                          {r.clientType === "legal_entity" ? "Legal Entity" : "Natural Person"}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className={`font-medium uppercase ${sideColor(r.side)}`}>{r.side}</span>
                    </TableCell>
                    <TableCell className="capitalize">{r.orderType}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {Number(r.quantity).toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {r.executedPrice
                        ? `${Number(r.executedPrice).toLocaleString(undefined, { maximumFractionDigits: 2 })} ${r.currency}`
                        : r.price
                          ? `${Number(r.price).toLocaleString(undefined, { maximumFractionDigits: 2 })} ${r.currency}`
                          : "-"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={r.orderStatus} />
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={validationColor(r.validationStatus)}>
                        {r.validationStatus === "valid" ? (
                          <>
                            <ShieldCheck className="h-3 w-3 mr-1" />
                            Valid
                          </>
                        ) : r.validationStatus === "failed" ? (
                          <>
                            <XCircle className="h-3 w-3 mr-1" />
                            Failed
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </>
                        )}
                      </Badge>
                      {r.validationErrors &&
                        Array.isArray(r.validationErrors) &&
                        r.validationErrors.length > 0 && (
                          <div className="text-xs text-red-600 dark:text-red-400 mt-1 max-w-[200px]">
                            {(r.validationErrors as string[]).join("; ")}
                          </div>
                        )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(r.orderTimestamp), "MMM d, HH:mm:ss")}
                      {r.executionTimestamp && (
                        <div className="text-green-600 dark:text-green-400">
                          Exec: {format(new Date(r.executionTimestamp), "HH:mm:ss.SSS")}
                        </div>
                      )}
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
          <CardTitle className="text-sm">ESMA Export Format</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-3 rounded-md border">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-sm">ISO 20022</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Message format methodology for structured order/trade data
              </p>
            </div>
            <div className="p-3 rounded-md border">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-4 w-4 text-green-600" />
                <span className="font-medium text-sm">ISO 24165 (DTI)</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Digital Token Identifier for crypto-asset identification
              </p>
            </div>
            <div className="p-3 rounded-md border">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="h-4 w-4 text-purple-600" />
                <span className="font-medium text-sm">ISO 17442 (LEI)</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Legal Entity Identifier for institutional client identification
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CaspLicensing() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("licenses");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editLicense, setEditLicense] = useState<License | null>(null);
  const [formData, setFormData] = useState({
    jurisdiction: "",
    countryCode: "",
    licenseType: "CASP Authorization",
    status: "pending",
    capitalCompliance: "0",
    passportingStatus: "not_applicable",
  });

  const {
    data: licensesData,
    isLoading: licensesLoading,
    isError: licensesError,
  } = useQuery<{ licenses: License[]; total: number }>({
    queryKey: ["/api/casp/licenses"],
  });

  const {
    data: fitProperData,
    isLoading: fitProperLoading,
    isError: fitProperError,
  } = useQuery<{ assessments: FitProperAssessment[]; total: number }>({
    queryKey: ["/api/casp/fit-proper"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) =>
      apiRequest("POST", "/api/casp/licenses", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/casp/licenses"] });
      setShowAddDialog(false);
      resetForm();
      toast({ title: "License Added", description: "CASP license application tracked." });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to create license.", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: Record<string, unknown>) =>
      apiRequest("PATCH", `/api/casp/licenses/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/casp/licenses"] });
      setEditLicense(null);
      resetForm();
      toast({ title: "License Updated" });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to update license.", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/casp/licenses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/casp/licenses"] });
      toast({ title: "License Removed" });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to delete license.", variant: "destructive" }),
  });

  function resetForm() {
    setFormData({
      jurisdiction: "",
      countryCode: "",
      licenseType: "CASP Authorization",
      status: "pending",
      capitalCompliance: "0",
      passportingStatus: "not_applicable",
    });
  }

  function openEdit(license: License) {
    setEditLicense(license);
    setFormData({
      jurisdiction: license.jurisdiction,
      countryCode: license.countryCode,
      licenseType: license.licenseType,
      status: license.status,
      capitalCompliance: String(license.capitalCompliance),
      passportingStatus: license.passportingStatus,
    });
  }

  function handleSubmit() {
    const payload = { ...formData, capitalCompliance: Number(formData.capitalCompliance) };
    if (editLicense) {
      updateMutation.mutate({ id: editLicense.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const {
    data: esmaData,
    isLoading: esmaLoading,
    isError: esmaError,
  } = useQuery<any>({
    queryKey: ["/api/casp-esma/esma-register"],
  });
  const {
    data: travelRuleData,
    isLoading: travelRuleLoading,
    isError: travelRuleError,
  } = useQuery<any>({
    queryKey: ["/api/casp-esma/travel-rule"],
  });
  const {
    data: deadlinesData,
    isLoading: deadlinesLoading,
    isError: deadlinesError,
  } = useQuery<any>({
    queryKey: ["/api/casp-esma/transitional-deadlines"],
  });

  const licenses = licensesData?.licenses || [];
  const assessments = fitProperData?.assessments || [];

  const stats = {
    totalLicenses: licenses.length,
    activeLicenses: licenses.filter((l) => l.status === "active").length,
    transitional: licenses.filter((l) => l.status === "transitional").length,
    passportingEnabled: licenses.filter((l) => l.passportingStatus === "enabled").length,
    pendingAssessments: assessments.filter(
      (a) => a.status === "pending" || a.status === "in_progress",
    ).length,
  };

  const avgCapitalCompliance =
    licenses.length > 0
      ? Math.round(licenses.reduce((sum, l) => sum + l.capitalCompliance, 0) / licenses.length)
      : 0;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            CASP Licensing
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="text-page-description">
            Crypto-Asset Service Provider licensing
          </p>{" "}
        </div>{" "}
        <Button
          onClick={() => {
            resetForm();
            setEditLicense(null);
            setShowAddDialog(true);
          }}
          data-testid="button-add-license"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add License
        </Button>{" "}
      </div>{" "}
      <Dialog
        open={showAddDialog || !!editLicense}
        onOpenChange={(v) => {
          if (!v) {
            setShowAddDialog(false);
            setEditLicense(null);
          }
        }}
      >
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editLicense ? "Edit License" : "Add CASP License"}</DialogTitle>{" "}
            <DialogDescription>
              Track a CASP license application or authorization.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div>
                <Label>Jurisdiction</Label>
                <Input
                  value={formData.jurisdiction}
                  onChange={(e) => setFormData((p) => ({ ...p, jurisdiction: e.target.value }))}
                  placeholder="e.g. Germany"
                  data-testid="input-jurisdiction"
                />
              </div>{" "}
              <div>
                <Label>Country Code</Label>
                <Input
                  value={formData.countryCode}
                  onChange={(e) => setFormData((p) => ({ ...p, countryCode: e.target.value }))}
                  placeholder="e.g. DE"
                  data-testid="input-country-code"
                />
              </div>{" "}
            </div>{" "}
            <div>
              <Label>License Type</Label>
              <Input
                value={formData.licenseType}
                onChange={(e) => setFormData((p) => ({ ...p, licenseType: e.target.value }))}
                data-testid="input-license-type"
              />
            </div>{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div>
                <Label>Status</Label>{" "}
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData((p) => ({ ...p, status: v }))}
                >
                  {" "}
                  <SelectTrigger data-testid="select-license-status">
                    <SelectValue />
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="active">Active</SelectItem>{" "}
                    <SelectItem value="transitional">Transitional</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div>
                <Label>Capital Compliance %</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.capitalCompliance}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, capitalCompliance: e.target.value }))
                  }
                  data-testid="input-capital"
                />
              </div>{" "}
            </div>{" "}
            <div>
              <Label>Passporting</Label>{" "}
              <Select
                value={formData.passportingStatus}
                onValueChange={(v) => setFormData((p) => ({ ...p, passportingStatus: v }))}
              >
                {" "}
                <SelectTrigger data-testid="select-passporting">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="enabled">Enabled</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="not_applicable">Not Applicable</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => {
                setShowAddDialog(false);
                setEditLicense(null);
              }}
              data-testid="button-cancel"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={
                createMutation.isPending || updateMutation.isPending || !formData.jurisdiction
              }
              data-testid="button-save-license"
            >
              {" "}
              {createMutation.isPending || updateMutation.isPending
                ? "Saving..."
                : editLicense
                  ? "Update"
                  : "Add License"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="card-stat-active">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Licenses</CardTitle>{" "}
            <Shield className="h-4 w-4 text-green-600" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-active">
              {stats.activeLicenses}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              of {stats.totalLicenses} total licenses
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-transitional">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Transitional</CardTitle>{" "}
            <Timer className="h-4 w-4 text-blue-600" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-transitional">
              {stats.transitional}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Under transitional provisions</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-passporting">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Passporting</CardTitle>{" "}
            <Globe className="h-4 w-4 text-purple-600" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-passporting">
              {stats.passportingEnabled}
            </div>{" "}
            <p className="text-xs text-muted-foreground">EU passporting enabled</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-capital">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Capital Compliance</CardTitle>{" "}
            <Landmark className="h-4 w-4 text-orange-600" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stat-capital">
              {avgCapitalCompliance}%
            </div>{" "}
            <p className="text-xs text-muted-foreground">Average across licenses</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="licenses" data-testid="tab-licenses">
            {" "}
            <Building2 className="h-4 w-4 mr-2" /> Licenses
          </TabsTrigger>{" "}
          <TabsTrigger value="fit-proper" data-testid="tab-fit-proper">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Fit & Proper
          </TabsTrigger>{" "}
          <TabsTrigger value="capital" data-testid="tab-capital">
            {" "}
            <Calculator className="h-4 w-4 mr-2" /> Capital Requirements
          </TabsTrigger>{" "}
          <TabsTrigger value="esma-register" data-testid="tab-esma-register">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> ESMA Register
          </TabsTrigger>{" "}
          <TabsTrigger value="travel-rule" data-testid="tab-travel-rule">
            {" "}
            <Send className="h-4 w-4 mr-2" /> Travel Rule
          </TabsTrigger>{" "}
          <TabsTrigger value="transitional" data-testid="tab-transitional">
            {" "}
            <Calendar className="h-4 w-4 mr-2" /> Transitional Deadlines
          </TabsTrigger>{" "}
          <TabsTrigger value="order-book" data-testid="tab-order-book">
            {" "}
            <BookOpen className="h-4 w-4 mr-2" /> ESMA Order Book
          </TabsTrigger>{" "}
          <TabsTrigger value="us-registration" data-testid="tab-us-registration">
            {" "}
            <Flag className="h-4 w-4 mr-2" /> US Registration
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="licenses" className="mt-6">
          {" "}
          {licensesLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          ) : licenses.length === 0 ? (
            <Card>
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                {" "}
                <Building2 className="h-12 w-12 mb-4 text-muted-foreground opacity-40" />{" "}
                <h3 className="font-medium mb-1">No Licenses</h3>{" "}
                <p className="text-sm text-muted-foreground">
                  CASP licenses will appear here once applications
                </p>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {licenses.map((license) => (
                <Card key={license.id} data-testid={`card-license-${license.id}`}>
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <div className="flex items-start justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <span className="text-2xl">{license.countryCode}</span>{" "}
                        <div>
                          {" "}
                          <CardTitle className="text-base">{license.jurisdiction}</CardTitle>{" "}
                          <CardDescription className="text-xs">
                            {license.licenseType}
                          </CardDescription>{" "}
                        </div>{" "}
                      </div>{" "}
                      <StatusBadge status={license.status} />{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Capital Compliance</span>{" "}
                        <span className="font-medium">{license.capitalCompliance}%</span>{" "}
                      </div>{" "}
                      <Progress value={license.capitalCompliance} className="h-2" />{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Passporting</span>{" "}
                      <StatusBadge status={license.passportingStatus} />{" "}
                    </div>{" "}
                    {license.grantedDate && (
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Granted</span>{" "}
                        <span>{format(new Date(license.grantedDate), "MMM d, yyyy")}</span>{" "}
                      </div>
                    )}
                    {license.transitionalDeadline && license.status === "transitional" && (
                      <div className="pt-2 border-t">
                        {" "}
                        <CountdownTimer deadline={license.transitionalDeadline} />{" "}
                      </div>
                    )}
                    <div className="flex gap-2 pt-3 border-t mt-3">
                      {" "}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(license)}
                        data-testid={`button-edit-license-${license.id}`}
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Edit
                      </Button>{" "}
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => deleteMutation.mutate(license.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-license-${license.id}`}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Remove
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>{" "}
        <TabsContent value="fit-proper" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5" /> Fit & Proper Assessments
              </CardTitle>{" "}
              <CardDescription>
                Management and shareholder suitability assessments
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {fitProperLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : assessments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No assessments</p>{" "}
                  <p className="text-sm">Fit & proper assessments will appear here</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Name</TableHead> <TableHead>Role</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Submitted</TableHead>{" "}
                      <TableHead>Completed</TableHead> <TableHead>Score</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {assessments.map((assessment) => (
                      <TableRow key={assessment.id} data-testid={`row-assessment-${assessment.id}`}>
                        {" "}
                        <TableCell className="font-medium">{assessment.personName}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">{assessment.role}</Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <StatusBadge status={assessment.status} />{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {format(new Date(assessment.submittedAt), "MMM d, yyyy")}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {assessment.completedAt
                            ? format(new Date(assessment.completedAt), "MMM d, yyyy")
                            : "-"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {assessment.assessmentScore !== null ? (
                            <span
                              className={
                                assessment.assessmentScore >= 70 ? "text-green-600" : "text-red-600"
                              }
                            >
                              {" "}
                              {assessment.assessmentScore}%
                            </span>
                          ) : (
                            "-"
                          )}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="capital" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Calculator className="h-5 w-5" /> Capital Requirements Calculator
              </CardTitle>{" "}
              <CardDescription>MiCA capital requirement calculations based on</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-6 md:grid-cols-2">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-medium">Minimum Capital Requirements</h3>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center justify-between p-3 rounded-md border">
                      {" "}
                      <div>
                        {" "}
                        <p className="font-medium">Class 1 Services</p>{" "}
                        <p className="text-sm text-muted-foreground">
                          Reception, transmission of orders
                        </p>{" "}
                      </div>{" "}
                      <Badge variant="secondary">EUR 50,000</Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between p-3 rounded-md border">
                      {" "}
                      <div>
                        {" "}
                        <p className="font-medium">Class 2 Services</p>{" "}
                        <p className="text-sm text-muted-foreground">
                          Custody, exchange, execution
                        </p>{" "}
                      </div>{" "}
                      <Badge variant="secondary">EUR 125,000</Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between p-3 rounded-md border">
                      {" "}
                      <div>
                        {" "}
                        <p className="font-medium">Class 3 Services</p>{" "}
                        <p className="text-sm text-muted-foreground">
                          Operating a trading platform
                        </p>{" "}
                      </div>{" "}
                      <Badge variant="secondary">EUR 150,000</Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-medium">Your Capital Status</h3>{" "}
                  <div className="p-4 rounded-md border space-y-4">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-muted-foreground">Required Capital</span>{" "}
                      <span className="font-bold">EUR 125,000</span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-muted-foreground">Current Capital</span>{" "}
                      <span className="font-bold text-green-600">EUR 180,000</span>{" "}
                    </div>{" "}
                    <Progress value={100} className="h-2" />{" "}
                    <div className="flex items-center gap-2 text-green-600">
                      {" "}
                      <CheckCircle className="h-4 w-4" />{" "}
                      <span className="text-sm font-medium">Capital requirements met</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="esma-register" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5" /> ESMA Register Entries
              </CardTitle>{" "}
              <CardDescription>
                European Securities and Markets Authority register
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {esmaLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : (Array.isArray(esmaData) ? esmaData : esmaData?.entries || []).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <FileText className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No register entries</p>{" "}
                  <p className="text-sm">ESMA register entries will appear here</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Entry Type</TableHead> <TableHead>Entity</TableHead>{" "}
                      <TableHead>NCA Authority</TableHead> <TableHead>Member State</TableHead>{" "}
                      <TableHead>Format</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Next Due</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {(Array.isArray(esmaData) ? esmaData : esmaData?.entries || []).map(
                      (entry: any, index: number) => (
                        <TableRow
                          key={entry.id || index}
                          data-testid={`row-esma-${entry.id || index}`}
                        >
                          {" "}
                          <TableCell className="font-medium">
                            {entry.entryType || entry.entry_type}
                          </TableCell>{" "}
                          <TableCell>{entry.entity}</TableCell>{" "}
                          <TableCell>
                            {entry.ncaAuthority || entry.nca_authority || entry.nca}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-1">
                              {" "}
                              <MapPin className="h-3 w-3 text-muted-foreground" />{" "}
                              {entry.memberState || entry.member_state}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline">{entry.format}</Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <StatusBadge status={entry.status} />{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {entry.nextDue || entry.next_due
                              ? format(new Date(entry.nextDue || entry.next_due), "MMM d, yyyy")
                              : "-"}
                          </TableCell>{" "}
                        </TableRow>
                      ),
                    )}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="travel-rule" className="mt-6">
          {" "}
          {(() => {
            const counterparties = Array.isArray(travelRuleData)
              ? travelRuleData
              : travelRuleData?.counterparties || [];
            const totalCounterparties = counterparties.length;
            const avgCompliance =
              totalCounterparties > 0
                ? Math.round(
                    counterparties.reduce(
                      (sum: number, c: any) => sum + (c.complianceRate || c.compliance_rate || 0),
                      0,
                    ) / totalCounterparties,
                  )
                : 0;
            const connectedCount = counterparties.filter(
              (c: any) => c.status === "connected",
            ).length;
            const totalTransfers = counterparties.reduce(
              (sum: number, c: any) => sum + (c.totalTransfers || c.total_transfers || 0),
              0,
            );

            return (
              <div className="space-y-6">
                {" "}
                <div className="grid gap-4 md:grid-cols-4">
                  {" "}
                  <Card data-testid="card-travel-counterparties">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">
                        Total Counterparties
                      </CardTitle>{" "}
                      <Network className="h-4 w-4 text-blue-600" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold" data-testid="text-travel-counterparties">
                        {totalCounterparties}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-travel-compliance">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">
                        Avg Compliance Rate
                      </CardTitle>{" "}
                      <Percent className="h-4 w-4 text-green-600" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold" data-testid="text-travel-compliance">
                        {avgCompliance}%
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-travel-connected">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">
                        Connected Integrations
                      </CardTitle>{" "}
                      <Send className="h-4 w-4 text-purple-600" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold" data-testid="text-travel-connected">
                        {connectedCount}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-travel-transfers">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium">Total Transfers</CardTitle>{" "}
                      <Globe className="h-4 w-4 text-orange-600" />{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-2xl font-bold" data-testid="text-travel-transfers">
                        {totalTransfers.toLocaleString()}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </div>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Send className="h-5 w-5" /> Travel Rule Counterparties
                    </CardTitle>{" "}
                    <CardDescription>FATF Travel Rule compliance tracking</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    {travelRuleLoading ? (
                      <div className="space-y-3">
                        {" "}
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-12" />
                        ))}
                      </div>
                    ) : counterparties.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        {" "}
                        <Send className="h-12 w-12 mb-3 opacity-40" />{" "}
                        <p className="font-medium">No counterparties</p>{" "}
                        <p className="text-sm">Travel rule counterparties will appear here</p>{" "}
                      </div>
                    ) : (
                      <Table>
                        {" "}
                        <TableHeader>
                          {" "}
                          <TableRow>
                            {" "}
                            <TableHead>Counterparty</TableHead> <TableHead>Type</TableHead>{" "}
                            <TableHead>Jurisdiction</TableHead> <TableHead>Protocol</TableHead>{" "}
                            <TableHead>Transfers</TableHead> <TableHead>Compliance Rate</TableHead>{" "}
                            <TableHead>Coverage</TableHead> <TableHead>Status</TableHead>{" "}
                          </TableRow>{" "}
                        </TableHeader>{" "}
                        <TableBody>
                          {" "}
                          {counterparties.map((cp: any, index: number) => {
                            const rate = cp.complianceRate || cp.compliance_rate || 0;
                            const rateColor =
                              rate >= 95
                                ? "text-green-600 dark:text-green-400"
                                : rate >= 85
                                  ? "text-yellow-600 dark:text-yellow-400"
                                  : "text-red-600 dark:text-red-400";
                            const total = cp.totalTransfers || cp.total_transfers || 0;
                            const compliant = cp.compliantTransfers || cp.compliant_transfers || 0;
                            return (
                              <TableRow
                                key={cp.id || index}
                                data-testid={`row-travel-${cp.id || index}`}
                              >
                                {" "}
                                <TableCell className="font-medium">
                                  {cp.counterparty || cp.name}
                                </TableCell>{" "}
                                <TableCell>
                                  {" "}
                                  <Badge variant="outline">{cp.type}</Badge>{" "}
                                </TableCell>{" "}
                                <TableCell>
                                  {" "}
                                  <div className="flex items-center gap-1">
                                    {" "}
                                    <MapPin className="h-3 w-3 text-muted-foreground" />{" "}
                                    {cp.jurisdiction}
                                  </div>{" "}
                                </TableCell>{" "}
                                <TableCell>{cp.protocol}</TableCell>{" "}
                                <TableCell>
                                  {" "}
                                  <span className="text-muted-foreground">
                                    {compliant}/{total}
                                  </span>{" "}
                                </TableCell>{" "}
                                <TableCell>
                                  {" "}
                                  <span className={`font-medium ${rateColor}`}>{rate}%</span>{" "}
                                </TableCell>{" "}
                                <TableCell>
                                  {" "}
                                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                                    {" "}
                                    <span>
                                      O: {cp.originatorCoverage || cp.originator_coverage || "-"}
                                    </span>{" "}
                                    <span>
                                      B: {cp.beneficiaryCoverage || cp.beneficiary_coverage || "-"}
                                    </span>{" "}
                                  </div>{" "}
                                </TableCell>{" "}
                                <TableCell>
                                  {" "}
                                  <StatusBadge status={cp.status} />{" "}
                                </TableCell>{" "}
                              </TableRow>
                            );
                          })}
                        </TableBody>{" "}
                      </Table>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            );
          })()}
        </TabsContent>{" "}
        <TabsContent value="transitional" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Calendar className="h-5 w-5" /> Transitional Deadlines by Member State
              </CardTitle>{" "}
              <CardDescription>MiCA grandfathering periods</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {deadlinesLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : (Array.isArray(deadlinesData) ? deadlinesData : deadlinesData?.deadlines || [])
                  .length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Calendar className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="font-medium">No deadlines</p>{" "}
                  <p className="text-sm">Transitional deadlines will appear here</p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Member State</TableHead> <TableHead>Country Code</TableHead>{" "}
                      <TableHead>NCA</TableHead> <TableHead>Grandfathering Deadline</TableHead>{" "}
                      <TableHead>Months</TableHead> <TableHead>Application Status</TableHead>{" "}
                      <TableHead>Risk Level</TableHead>{" "}
                      <TableHead>Operating Under Grandfathering</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {(Array.isArray(deadlinesData)
                      ? deadlinesData
                      : deadlinesData?.deadlines || []
                    ).map((dl: any, index: number) => {
                      const deadline =
                        dl.grandfatheringDeadline || dl.grandfathering_deadline || dl.deadline;
                      const deadlinePassed = deadline
                        ? differenceInDays(new Date(deadline), new Date()) <= 0
                        : true;
                      return (
                        <TableRow
                          key={dl.id || index}
                          data-testid={`row-deadline-${dl.id || index}`}
                        >
                          {" "}
                          <TableCell className="font-medium">
                            {" "}
                            <div className="flex items-center gap-1">
                              {" "}
                              <MapPin className="h-3 w-3 text-muted-foreground" />{" "}
                              {dl.memberState || dl.member_state}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline">
                              {dl.countryCode || dl.country_code}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>{dl.nca}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            {deadline ? (
                              <div className="space-y-1">
                                {" "}
                                <div>{format(new Date(deadline), "MMM d, yyyy")}</div>{" "}
                                {!deadlinePassed && <CountdownTimer deadline={deadline} />}
                              </div>
                            ) : (
                              "-"
                            )}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {dl.months || dl.transitionMonths || dl.transition_months || "-"}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <StatusBadge
                              status={dl.applicationStatus || dl.application_status || dl.status}
                            />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <StatusBadge status={dl.riskLevel || dl.risk_level} />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {dl.operatingUnderGrandfathering ||
                            dl.operating_under_grandfathering ? (
                              <Badge
                                variant="outline"
                                className="bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400"
                              >
                                {" "}
                                <CheckCircle className="h-3 w-3 mr-1" /> Yes
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="bg-gray-500/10 dark:bg-gray-500/20 text-gray-700 dark:text-gray-400"
                              >
                                {" "}
                                No
                              </Badge>
                            )}
                          </TableCell>{" "}
                        </TableRow>
                      );
                    })}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="order-book" className="mt-6">
          {" "}
          <EsmaOrderBookTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="us-registration" className="mt-6">
          {" "}
          <UsRegistrationTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related licensing and regulatory tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/mica-dora">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-mica-dora"
              >
                {" "}
                <div>
                  <p className="font-medium">MiCA & DORA</p>
                  <p className="text-sm text-muted-foreground">
                    Manage EU MiCA licensing and DORA resilience requirements
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/enterprise-controls">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-enterprise-controls"
              >
                {" "}
                <div>
                  <p className="font-medium">Enterprise Controls</p>
                  <p className="text-sm text-muted-foreground">
                    Map CASP controls to enterprise security frameworks
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/audit-center">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-center"
              >
                {" "}
                <div>
                  <p className="font-medium">Audit Center</p>
                  <p className="text-sm text-muted-foreground">
                    Prepare for CASP licensing audits and track findings
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/regulator-submissions">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-regulator-submissions"
              >
                {" "}
                <div>
                  <p className="font-medium">Regulatory Filings</p>
                  <p className="text-sm text-muted-foreground">
                    Submit CASP license applications and regulatory reports
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
