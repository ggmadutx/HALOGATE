import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ResellerClientSubmission } from "@shared/schema";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  UserCheck,
  Users,
  Shield,
  Clock,
  Download,
  Eye,
  AlertTriangle,
  Plus,
  ChevronDown,
  ChevronUp,
  XCircle,
  CalendarPlus,
  FileText,
  Info,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

interface AuditorAccess {
  id: string;
  auditorName: string;
  auditFirm: string;
  email: string;
  accessStart: string;
  expiration: string;
  status: "Active" | "Expiring Soon" | "Expired";
  scope: string[];
}

interface ActivityLogEntry {
  id: string;
  timestamp: string;
  auditor: string;
  action: string;
  ipAddress: string;
}

interface UserCapData {
  total: number;
  used: number;
  employees: number;
  resellerStaff: number;
  auditors: number;
}

const mockAuditors: Record<string, AuditorAccess[]> = {
  "client-1": [
    {
      id: "aud-1",
      auditorName: "John Smith",
      auditFirm: "Deloitte Digital Assets",
      email: "j.smith@deloitte.com",
      accessStart: "2025-12-15",
      expiration: "2026-02-13",
      status: "Active",
      scope: ["GRC Program Overview", "Control Evidence", "Policy Documents"],
    },
    {
      id: "aud-2",
      auditorName: "Sarah Chen",
      auditFirm: "KPMG Crypto Audit",
      email: "s.chen@kpmg.com",
      accessStart: "2025-12-01",
      expiration: "2026-01-05",
      status: "Expiring Soon",
      scope: ["Control Evidence", "Monitoring Logs"],
    },
  ],
  "client-2": [
    {
      id: "aud-3",
      auditorName: "Michael Brown",
      auditFirm: "PwC Blockchain",
      email: "m.brown@pwc.com",
      accessStart: "2025-11-01",
      expiration: "2025-12-31",
      status: "Expired",
      scope: ["Policy Documents", "Remediation Tracker"],
    },
  ],
};

const mockActivityLog: ActivityLogEntry[] = [
  {
    id: "log-1",
    timestamp: "2026-01-02 14:32:15",
    auditor: "John Smith",
    action: "Viewed Policy: Key Management Policy v2.3",
    ipAddress: "198.51.100.42",
  },
  {
    id: "log-2",
    timestamp: "2026-01-02 14:28:03",
    auditor: "John Smith",
    action: "Downloaded Evidence: SOC 2 Control Matrix",
    ipAddress: "198.51.100.42",
  },
  {
    id: "log-3",
    timestamp: "2026-01-02 11:15:44",
    auditor: "Sarah Chen",
    action: "Accessed Scorecard: Q4 2025 Compliance Report",
    ipAddress: "203.0.113.18",
  },
  {
    id: "log-4",
    timestamp: "2026-01-01 16:42:22",
    auditor: "John Smith",
    action: "Viewed Policy: Incident Response Procedures",
    ipAddress: "198.51.100.42",
  },
  {
    id: "log-5",
    timestamp: "2026-01-01 10:05:33",
    auditor: "Sarah Chen",
    action: "Viewed Monitoring Logs: December 2025",
    ipAddress: "203.0.113.18",
  },
];

const baseUserCap: Record<string, { employees: number; resellerStaff: number }> = {
  "client-1": { employees: 52, resellerStaff: 8 },
  "client-2": { employees: 71, resellerStaff: 12 },
  "client-3": { employees: 18, resellerStaff: 3 },
  "client-4": { employees: 38, resellerStaff: 5 },
};

const accessScopes = [
  { id: "grc-overview", label: "GRC Program Overview" },
  { id: "control-evidence", label: "Control Evidence" },
  { id: "policy-documents", label: "Policy Documents" },
  { id: "monitoring-logs", label: "Monitoring Logs" },
  { id: "remediation-tracker", label: "Remediation Tracker" },
];

const grantAccessSchema = z.object({
  auditorName: z.string().min(1, "Auditor name is required"),
  auditFirm: z.string().min(1, "Audit firm is required"),
  email: z.string().email("Please enter a valid email address"),
  accessDuration: z.string().min(1, "Please select access duration"),
  customDays: z.string().optional(),
  scopes: z.array(z.string()).min(1, "Please select at least one access scope"),
  ndaAcknowledged: z.boolean().refine((val) => val === true, "You must acknowledge the NDA terms"),
});

type GrantAccessFormData = z.infer<typeof grantAccessSchema>;

const exportAuthSchema = z.object({
  dataDescription: z.string().min(10, "Please describe the data to be exported"),
  reason: z.string().min(10, "Please provide the reason for export"),
});

type ExportAuthFormData = z.infer<typeof exportAuthSchema>;

const statusColors: Record<string, string> = {
  Active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  "Expiring Soon": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  Expired: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export default function PartnerAuditorAccess({
  clients,
  clientsLoading,
  clientsError,
}: {
  clients: ResellerClientSubmission[];
  clientsLoading: boolean;
  clientsError: boolean;
}) {
  const { toast } = useToast();
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [grantAccessOpen, setGrantAccessOpen] = useState(false);
  const [exportAuthOpen, setExportAuthOpen] = useState(false);
  const [activityLogOpen, setActivityLogOpen] = useState(false);
  const [activityFilter, setActivityFilter] = useState<string>("all");
  const [auditors, setAuditors] = useState<Record<string, AuditorAccess[]>>(mockAuditors);

  const grantForm = useForm<GrantAccessFormData>({
    resolver: zodResolver(grantAccessSchema),
    defaultValues: {
      auditorName: "",
      auditFirm: "",
      email: "",
      accessDuration: "30",
      customDays: "",
      scopes: [],
      ndaAcknowledged: false,
    },
  });

  const exportForm = useForm<ExportAuthFormData>({
    resolver: zodResolver(exportAuthSchema),
    defaultValues: {
      dataDescription: "",
      reason: "",
    },
  });

  const currentAuditors = selectedClient ? auditors[selectedClient] || [] : [];

  const userCap =
    selectedClient && baseUserCap[selectedClient]
      ? (() => {
          const base = baseUserCap[selectedClient];
          const auditorCount = currentAuditors.filter(
            (a) => a.status === "Active" || a.status === "Expiring Soon",
          ).length;
          const used = base.employees + base.resellerStaff + auditorCount;
          return {
            total: 100,
            used,
            employees: base.employees,
            resellerStaff: base.resellerStaff,
            auditors: auditorCount,
          };
        })()
      : null;

  const usagePercent = userCap ? Math.round((userCap.used / userCap.total) * 100) : 0;

  const filteredActivityLog =
    activityFilter === "all"
      ? mockActivityLog
      : mockActivityLog.filter((log) => log.auditor === activityFilter);

  const uniqueAuditors = Array.from(new Set(mockActivityLog.map((log) => log.auditor)));

  const handleGrantAccess = (data: GrantAccessFormData) => {
    if (userCap && userCap.used >= userCap.total) {
      toast({
        title: "User Cap Exceeded",
        description: `Cannot grant access. Your client has reached the`,
        variant: "destructive",
      });
      return;
    }

    if (userCap && userCap.used >= userCap.total - 5) {
      toast({
        title: "Approaching User Cap",
        description: `Warning: Only${userCap.total - userCap.used}user slots remaining. Adding`,
      });
    }

    const duration =
      data.accessDuration === "custom"
        ? parseInt(data.customDays || "30")
        : parseInt(data.accessDuration);

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + duration);

    const newAuditor: AuditorAccess = {
      id: `aud-${Date.now()}`,
      auditorName: data.auditorName,
      auditFirm: data.auditFirm,
      email: data.email,
      accessStart: startDate.toISOString().split("T")[0],
      expiration: endDate.toISOString().split("T")[0],
      status: "Active",
      scope: data.scopes.map((s) => accessScopes.find((scope) => scope.id === s)?.label || s),
    };

    setAuditors((prev) => ({
      ...prev,
      [selectedClient]: [...(prev[selectedClient] || []), newAuditor],
    }));

    toast({
      title: "Access Granted",
      description: `Read-only access granted to${data.auditorName}for${duration}`,
    });

    grantForm.reset();
    setGrantAccessOpen(false);
  };

  const handleRevokeAccess = (auditorId: string) => {
    setAuditors((prev) => ({
      ...prev,
      [selectedClient]: prev[selectedClient]?.filter((a) => a.id !== auditorId) || [],
    }));

    toast({
      title: "Access Revoked",
      description: "Auditor access has been revoked successfully.",
    });
  };

  const handleExtendAccess = (auditorId: string) => {
    setAuditors((prev) => ({
      ...prev,
      [selectedClient]:
        prev[selectedClient]?.map((a) => {
          if (a.id === auditorId) {
            const newExpiration = new Date(a.expiration);
            newExpiration.setDate(newExpiration.getDate() + 30);
            return {
              ...a,
              expiration: newExpiration.toISOString().split("T")[0],
              status: "Active" as const,
            };
          }
          return a;
        }) || [],
    }));

    toast({
      title: "Access Extended",
      description: "Auditor access has been extended by 30 days.",
    });
  };

  const handleExportAuth = (data: ExportAuthFormData) => {
    toast({
      title: "Authorization Request Submitted",
      description: "Your export authorization request submitted for",
    });
    exportForm.reset();
    setExportAuthOpen(false);
  };

  const handleExportActivityLog = () => {
    toast({
      title: "Activity Log Exported",
      description: "The activity log exported to CSV.",
    });
  };

  return (
    <div className="space-y-6" data-testid="page-partner-auditor-access">
      {" "}
      <div className="space-y-4">
        {" "}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">
              {" "}
              Auditor Access Management
            </h1>{" "}
            <p className="text-muted-foreground" data-testid="text-page-subtitle">
              Grant and manage read-only access
            </p>{" "}
          </div>{" "}
          <div className="flex flex-wrap items-center gap-3">
            {" "}
            <Select value={selectedClient} onValueChange={setSelectedClient}>
              {" "}
              <SelectTrigger className="w-[220px]" data-testid="select-client">
                {" "}
                <SelectValue
                  placeholder={
                    clientsLoading
                      ? "Loading..."
                      : clientsError
                        ? "Failed to load clients"
                        : "Select client..."
                  }
                />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {clients.map((client) => (
                  <SelectItem
                    key={client.id}
                    value={String(client.id)}
                    data-testid={`option-client-${client.id}`}
                  >
                    {" "}
                    {client.clientCompanyName}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </div>{" "}
        <Alert variant="default" data-testid="alert-user-cap-warning">
          {" "}
          <AlertTriangle className="h-4 w-4" /> <AlertTitle>User Cap Notice</AlertTitle>{" "}
          <AlertDescription>
            {" "}
            Auditor logins count toward your client's 100-user Active User cap
          </AlertDescription>{" "}
        </Alert>{" "}
      </div>{" "}
      {!selectedClient ? (
        <Card>
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12">
            {" "}
            <Users className="h-12 w-12 text-muted-foreground mb-4" />{" "}
            <p
              className="text-muted-foreground text-center"
              data-testid="text-select-client-prompt"
            >
              Select a client to manage auditor access
            </p>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-6">
          {" "}
          <div className="grid gap-6 lg:grid-cols-3">
            {" "}
            <Card className="lg:col-span-2">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <UserCheck className="h-5 w-5" /> Active Auditor Access
                  </CardTitle>{" "}
                  <CardDescription>Manage third-party auditor permissions</CardDescription>{" "}
                </div>{" "}
                <Button onClick={() => setGrantAccessOpen(true)} data-testid="button-grant-access">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Grant New Access
                </Button>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {currentAuditors.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    {" "}
                    <Shield className="h-10 w-10 text-muted-foreground mb-3" />{" "}
                    <p className="text-muted-foreground" data-testid="text-no-auditors">
                      No auditors have been granted access
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      Click "Grant New Access" to add an auditor
                    </p>{" "}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    {" "}
                    <Table data-testid="table-auditors">
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Auditor Name</TableHead> <TableHead>Audit Firm</TableHead>{" "}
                          <TableHead>Email</TableHead> <TableHead>Access Start</TableHead>{" "}
                          <TableHead>Expiration</TableHead> <TableHead>Status</TableHead>{" "}
                          <TableHead>Actions</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {currentAuditors.map((auditor) => (
                          <TableRow key={auditor.id} data-testid={`row-auditor-${auditor.id}`}>
                            {" "}
                            <TableCell
                              className="font-medium"
                              data-testid={`text-auditor-name-${auditor.id}`}
                            >
                              {" "}
                              {auditor.auditorName}
                            </TableCell>{" "}
                            <TableCell data-testid={`text-audit-firm-${auditor.id}`}>
                              {" "}
                              {auditor.auditFirm}
                            </TableCell>{" "}
                            <TableCell data-testid={`text-auditor-email-${auditor.id}`}>
                              {" "}
                              {auditor.email}
                            </TableCell>{" "}
                            <TableCell data-testid={`text-access-start-${auditor.id}`}>
                              {" "}
                              {auditor.accessStart}
                            </TableCell>{" "}
                            <TableCell data-testid={`text-expiration-${auditor.id}`}>
                              {" "}
                              {auditor.expiration}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <Badge
                                className={statusColors[auditor.status]}
                                data-testid={`badge-status-${auditor.id}`}
                              >
                                {" "}
                                {auditor.status}
                              </Badge>{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <div className="flex items-center gap-1">
                                {" "}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleExtendAccess(auditor.id)}
                                  title="Extend Access"
                                  data-testid={`button-extend-${auditor.id}`}
                                >
                                  {" "}
                                  <CalendarPlus className="h-4 w-4" />{" "}
                                </Button>{" "}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRevokeAccess(auditor.id)}
                                  title="Revoke Access"
                                  data-testid={`button-revoke-${auditor.id}`}
                                >
                                  {" "}
                                  <XCircle className="h-4 w-4" />{" "}
                                </Button>{" "}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setActivityLogOpen(true)}
                                  title="View Activity Log"
                                  data-testid={`button-activity-${auditor.id}`}
                                >
                                  {" "}
                                  <Eye className="h-4 w-4" />{" "}
                                </Button>{" "}
                              </div>{" "}
                            </TableCell>{" "}
                          </TableRow>
                        ))}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-user-cap-tracker">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Users className="h-5 w-5" /> User Cap Tracker
                </CardTitle>{" "}
                <CardDescription>Current user allocation</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {userCap && (
                  <>
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between">
                        {" "}
                        <span className="text-sm font-medium" data-testid="text-active-users">
                          {" "}
                          Active Users: {userCap.used} / {userCap.total}
                        </span>{" "}
                        <span
                          className="text-sm text-muted-foreground"
                          data-testid="text-usage-percent"
                        >
                          {" "}
                          ({usagePercent}% used)
                        </span>{" "}
                      </div>{" "}
                      <Progress
                        value={usagePercent}
                        className={usagePercent >= 90 ? "bg-red-100 dark:bg-red-900" : ""}
                        data-testid="progress-user-cap"
                      />{" "}
                    </div>{" "}
                    {usagePercent >= 90 && (
                      <Alert variant="destructive" data-testid="alert-capacity-warning">
                        {" "}
                        <AlertTriangle className="h-4 w-4" />{" "}
                        <AlertDescription>
                          {" "}
                          Near capacity! Consider reviewing user allocations.
                        </AlertDescription>{" "}
                      </Alert>
                    )}
                    <div className="space-y-2 pt-2 border-t">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Employees</span>{" "}
                        <span className="font-medium" data-testid="text-employee-count">
                          {userCap.employees}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Reseller Staff</span>{" "}
                        <span className="font-medium" data-testid="text-reseller-count">
                          {userCap.resellerStaff}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Auditors</span>{" "}
                        <span className="font-medium" data-testid="text-auditor-count">
                          {userCap.auditors}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card data-testid="card-export-restrictions">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> Data Export Restrictions
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="space-y-3">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Info className="h-4 w-4 mt-0.5 text-muted-foreground" />{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Auditors have read-only access to designated areas
                  </p>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Info className="h-4 w-4 mt-0.5 text-muted-foreground" />{" "}
                  <p className="text-sm text-muted-foreground">
                    Bulk data exports require written authorization
                  </p>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Info className="h-4 w-4 mt-0.5 text-muted-foreground" />{" "}
                  <p className="text-sm text-muted-foreground">
                    All auditor actions are logged for
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Button
                variant="outline"
                onClick={() => setExportAuthOpen(true)}
                data-testid="button-request-export-auth"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> Request Export Authorization
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Collapsible open={activityLogOpen} onOpenChange={setActivityLogOpen}>
            {" "}
            <Card data-testid="card-activity-log">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Clock className="h-5 w-5" /> Auditor Activity Log
                  </CardTitle>{" "}
                  <CardDescription>Recent auditor actions and access history</CardDescription>{" "}
                </div>{" "}
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-testid="button-toggle-activity-log"
                    aria-label="Expand"
                  >
                    {" "}
                    {activityLogOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>{" "}
              </CardHeader>{" "}
              <CollapsibleContent>
                {" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {" "}
                    <Select value={activityFilter} onValueChange={setActivityFilter}>
                      {" "}
                      <SelectTrigger className="w-[200px]" data-testid="select-activity-filter">
                        {" "}
                        <SelectValue placeholder="Filter by auditor" />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="all">All Auditors</SelectItem>{" "}
                        {uniqueAuditors.map((auditor) => (
                          <SelectItem key={auditor} value={auditor}>
                            {" "}
                            {auditor}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <Button
                      variant="outline"
                      onClick={handleExportActivityLog}
                      data-testid="button-export-activity-log"
                    >
                      {" "}
                      <Download className="h-4 w-4 mr-2" /> Export Activity Log
                    </Button>{" "}
                  </div>{" "}
                  <div className="overflow-x-auto">
                    {" "}
                    <Table data-testid="table-activity-log">
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Timestamp</TableHead> <TableHead>Auditor</TableHead>{" "}
                          <TableHead>Action</TableHead> <TableHead>IP Address</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {filteredActivityLog.map((log) => (
                          <TableRow key={log.id} data-testid={`row-activity-${log.id}`}>
                            {" "}
                            <TableCell className="text-sm" data-testid={`text-timestamp-${log.id}`}>
                              {" "}
                              {log.timestamp}
                            </TableCell>{" "}
                            <TableCell data-testid={`text-log-auditor-${log.id}`}>
                              {" "}
                              {log.auditor}
                            </TableCell>{" "}
                            <TableCell data-testid={`text-action-${log.id}`}>
                              {" "}
                              {log.action}
                            </TableCell>{" "}
                            <TableCell
                              className="font-mono text-sm"
                              data-testid={`text-ip-${log.id}`}
                            >
                              {" "}
                              {log.ipAddress}
                            </TableCell>{" "}
                          </TableRow>
                        ))}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </CollapsibleContent>{" "}
            </Card>{" "}
          </Collapsible>{" "}
        </div>
      )}
      <Dialog open={grantAccessOpen} onOpenChange={setGrantAccessOpen}>
        {" "}
        <DialogContent className="sm:max-w-[500px]" data-testid="dialog-grant-access">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Grant Auditor Access</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Provide read-only access for third-party auditors
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...grantForm}>
            {" "}
            <form onSubmit={grantForm.handleSubmit(handleGrantAccess)} className="space-y-4">
              {" "}
              <FormField
                control={grantForm.control}
                name="auditorName"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Auditor Name *</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Enter auditor name"
                        {...field}
                        data-testid="input-auditor-name"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={grantForm.control}
                name="auditFirm"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Audit Firm *</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Enter audit firm"
                        {...field}
                        data-testid="input-audit-firm"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={grantForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Email Address *</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        type="email"
                        placeholder="auditor@example.com"
                        {...field}
                        data-testid="input-email"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={grantForm.control}
                name="accessDuration"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Access Duration</FormLabel>{" "}
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-duration">
                          {" "}
                          <SelectValue placeholder="Select duration" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="30">30 days</SelectItem>{" "}
                        <SelectItem value="60">60 days</SelectItem>{" "}
                        <SelectItem value="90">90 days</SelectItem>{" "}
                        <SelectItem value="custom">Custom</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              {grantForm.watch("accessDuration") === "custom" && (
                <FormField
                  control={grantForm.control}
                  name="customDays"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Custom Duration (days)</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="number"
                          min="1"
                          max="365"
                          placeholder="Enter number of days"
                          {...field}
                          data-testid="input-custom-days"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={grantForm.control}
                name="scopes"
                render={() => (
                  <FormItem>
                    {" "}
                    <FormLabel>Access Scope</FormLabel>{" "}
                    <div className="space-y-2">
                      {" "}
                      {accessScopes.map((scope) => (
                        <FormField
                          key={scope.id}
                          control={grantForm.control}
                          name="scopes"
                          render={({ field }) => (
                            <FormItem className="flex items-center gap-2 space-y-0">
                              {" "}
                              <FormControl>
                                {" "}
                                <Checkbox
                                  checked={field.value?.includes(scope.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, scope.id])
                                      : field.onChange(
                                          field.value?.filter((value) => value !== scope.id),
                                        );
                                  }}
                                  data-testid={`checkbox-scope-${scope.id}`}
                                />{" "}
                              </FormControl>{" "}
                              <Label className="text-sm font-normal">{scope.label}</Label>{" "}
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={grantForm.control}
                name="ndaAcknowledged"
                render={({ field }) => (
                  <FormItem className="flex items-start gap-2 space-y-0 rounded-md border p-3">
                    {" "}
                    <FormControl>
                      {" "}
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-nda-acknowledgment"
                      />{" "}
                    </FormControl>{" "}
                    <div className="space-y-1 leading-none">
                      {" "}
                      <Label className="text-sm">
                        {" "}
                        I confirm this auditor is bound by applicable NDA terms
                      </Label>{" "}
                    </div>{" "}
                  </FormItem>
                )}
              />{" "}
              <FormMessage>{grantForm.formState.errors.ndaAcknowledged?.message}</FormMessage>{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setGrantAccessOpen(false)}
                  data-testid="button-cancel-grant"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button type="submit" data-testid="button-submit-grant">
                  {" "}
                  <UserCheck className="h-4 w-4 mr-2" /> Grant Read-Only Access
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={exportAuthOpen} onOpenChange={setExportAuthOpen}>
        {" "}
        <DialogContent className="sm:max-w-[500px]" data-testid="dialog-export-auth">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Request Export Authorization</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Submit a request for bulk data export authorization
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...exportForm}>
            {" "}
            <form onSubmit={exportForm.handleSubmit(handleExportAuth)} className="space-y-4">
              {" "}
              <FormField
                control={exportForm.control}
                name="dataDescription"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Data to be Exported *</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Describe the data that needs to be exported..."
                        className="min-h-[100px]"
                        {...field}
                        data-testid="textarea-data-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={exportForm.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Reason for Export *</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Explain why this export is necessary..."
                        className="min-h-[100px]"
                        {...field}
                        data-testid="textarea-export-reason"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setExportAuthOpen(false)}
                  data-testid="button-cancel-export"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button type="submit" data-testid="button-submit-export-auth">
                  {" "}
                  Submit Request
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
