import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  AlertTriangle,
  Plus,
  Search,
  MessageSquareWarning,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  Shield,
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  open: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  under_review: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  investigating: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  resolved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  escalated: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  closed: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

const SEVERITY_COLORS: Record<string, string> = {
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-800 dark:text-yellow-300",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-300",
  critical: "bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-300",
};

const COMPLAINT_TYPES = [
  "Unauthorized data processing",
  "Data breach notification failure",
  "DSAR response delay",
  "Consent withdrawal not honored",
  "Data accuracy dispute",
  "Excessive data collection",
  "Cross-border transfer concern",
  "Third-party sharing complaint",
  "Other",
];

export default function PrivacyComplaintTracking() {
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [showEscalate, setShowEscalate] = useState<string | null>(null);
  const [showResolve, setShowResolve] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const {
    data: complaints = [],
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/complaints"],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/complaints", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
      setShowCreate(false);
      toast({
        title: "Complaint Created",
        description: "Privacy complaint has been logged and assigned a ticket number.",
      });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to create complaint", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => apiRequest("PATCH", `/api/complaints/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
      setShowEscalate(null);
      setShowResolve(null);
      toast({ title: "Updated", description: "Complaint status updated successfully." });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to update complaint", variant: "destructive" }),
  });

  const filtered = complaints.filter((c: any) => {
    const matchesSearch =
      !search ||
      c.ticketNumber?.toLowerCase().includes(search.toLowerCase()) ||
      c.complainantName?.toLowerCase().includes(search.toLowerCase()) ||
      c.complaintType?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: complaints.length,
    open: complaints.filter(
      (c: any) =>
        c.status === "open" || c.status === "under_review" || c.status === "investigating",
    ).length,
    escalated: complaints.filter((c: any) => c.status === "escalated").length,
    resolved: complaints.filter((c: any) => c.status === "resolved" || c.status === "closed")
      .length,
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="privacy-complaint-tracking">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
            Privacy Complaint Tracking
          </h1>
          <p className="text-muted-foreground mt-1">
            SOC 2 Controls: P8.1, P8.9, P8.10 — Complaint management and escalation procedures
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => window.open("/halogate-admin/governance-signoff", "_self")}
            data-testid="button-governance-signoff"
          >
            <Shield className="mr-2 h-4 w-4" />
            Governance Sign-Off
          </Button>
          <Button onClick={() => setShowCreate(true)} data-testid="button-create-complaint">
            <Plus className="mr-2 h-4 w-4" />
            Log Complaint
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <MessageSquareWarning className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-complaints">
                  {stats.total}
                </p>
                <p className="text-sm text-muted-foreground">Total Complaints</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-open-complaints">
                  {stats.open}
                </p>
                <p className="text-sm text-muted-foreground">Active / Open</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-8 w-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-escalated-complaints">
                  {stats.escalated}
                </p>
                <p className="text-sm text-muted-foreground">Escalated</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-resolved-complaints">
                  {stats.resolved}
                </p>
                <p className="text-sm text-muted-foreground">Resolved / Closed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Complaint Register</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search complaints..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-complaints"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40" data-testid="select-filter-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <MessageSquareWarning className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No complaints found</p>
              <p className="text-sm mt-1">Log a new privacy complaint to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket</TableHead>
                  <TableHead>Complainant</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((complaint: any) => (
                  <TableRow key={complaint.id} data-testid={`row-complaint-${complaint.id}`}>
                    <TableCell className="font-mono text-sm">{complaint.ticketNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{complaint.complainantName}</p>
                        <p className="text-xs text-muted-foreground">
                          {complaint.complainantEmail}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{complaint.complaintType}</TableCell>
                    <TableCell>
                      <Badge
                        className={SEVERITY_COLORS[complaint.severity || "medium"]}
                        variant="outline"
                      >
                        {complaint.severity || "medium"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={STATUS_COLORS[complaint.status || "open"]}
                        variant="outline"
                      >
                        {(complaint.status || "open").replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {complaint.createdAt
                        ? new Date(complaint.createdAt).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {complaint.status !== "resolved" && complaint.status !== "closed" && (
                          <>
                            {complaint.status !== "escalated" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600"
                                onClick={() => setShowEscalate(complaint.id)}
                                data-testid={`button-escalate-${complaint.id}`}
                              >
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                                Escalate
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600"
                              onClick={() => setShowResolve(complaint.id)}
                              data-testid={`button-resolve-${complaint.id}`}
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Resolve
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateComplaintDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={(data: any) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />

      <EscalateDialog
        open={!!showEscalate}
        onClose={() => setShowEscalate(null)}
        onSubmit={(reason: string) =>
          updateMutation.mutate({
            id: showEscalate,
            status: "escalated",
            escalationReason: reason,
          })
        }
        isPending={updateMutation.isPending}
      />

      <ResolveDialog
        open={!!showResolve}
        onClose={() => setShowResolve(null)}
        onSubmit={(notes: string) =>
          updateMutation.mutate({
            id: showResolve,
            status: "resolved",
            resolutionNotes: notes,
          })
        }
        isPending={updateMutation.isPending}
      />
    </div>
  );
}

function CreateComplaintDialog({ open, onClose, onSubmit, isPending }: any) {
  const [form, setForm] = useState({
    complainantName: "",
    complainantEmail: "",
    complaintType: "",
    description: "",
    severity: "medium",
    jurisdiction: "gdpr",
  });

  const handleSubmit = () => {
    if (!form.complainantName || !form.complainantEmail || !form.complaintType || !form.description)
      return;
    onSubmit(form);
    setForm({
      complainantName: "",
      complainantEmail: "",
      complaintType: "",
      description: "",
      severity: "medium",
      jurisdiction: "gdpr",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Log Privacy Complaint</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Complainant Name</Label>
              <Input
                value={form.complainantName}
                onChange={(e) => setForm((f) => ({ ...f, complainantName: e.target.value }))}
                data-testid="input-complainant-name"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={form.complainantEmail}
                onChange={(e) => setForm((f) => ({ ...f, complainantEmail: e.target.value }))}
                data-testid="input-complainant-email"
              />
            </div>
          </div>
          <div>
            <Label>Complaint Type</Label>
            <Select
              value={form.complaintType}
              onValueChange={(v) => setForm((f) => ({ ...f, complaintType: v }))}
            >
              <SelectTrigger data-testid="select-complaint-type">
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent>
                {COMPLAINT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Severity</Label>
              <Select
                value={form.severity}
                onValueChange={(v) => setForm((f) => ({ ...f, severity: v }))}
              >
                <SelectTrigger data-testid="select-severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Jurisdiction</Label>
              <Select
                value={form.jurisdiction}
                onValueChange={(v) => setForm((f) => ({ ...f, jurisdiction: v }))}
              >
                <SelectTrigger data-testid="select-jurisdiction">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gdpr">GDPR (EU)</SelectItem>
                  <SelectItem value="ccpa">CCPA (California)</SelectItem>
                  <SelectItem value="popia">POPIA (South Africa)</SelectItem>
                  <SelectItem value="ndpr">NDPR (Nigeria)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={4}
              data-testid="input-description"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending} data-testid="button-submit-complaint">
            {isPending ? "Creating..." : "Log Complaint"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EscalateDialog({ open, onClose, onSubmit, isPending }: any) {
  const [reason, setReason] = useState("");
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Escalate Complaint
          </DialogTitle>
        </DialogHeader>
        <div>
          <Label>Escalation Reason</Label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Describe why this complaint requires escalation..."
            data-testid="input-escalation-reason"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Escalated complaints are routed to the DPO and CEO for governance sign-off.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onSubmit(reason);
              setReason("");
            }}
            disabled={isPending || !reason}
            data-testid="button-confirm-escalate"
          >
            {isPending ? "Escalating..." : "Escalate to Governance"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResolveDialog({ open, onClose, onSubmit, isPending }: any) {
  const [notes, setNotes] = useState("");
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            Resolve Complaint
          </DialogTitle>
        </DialogHeader>
        <div>
          <Label>Resolution Notes</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Describe how this complaint was resolved..."
            data-testid="input-resolution-notes"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Resolution attestation will be available in Governance Sign-Off.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSubmit(notes);
              setNotes("");
            }}
            disabled={isPending || !notes}
            data-testid="button-confirm-resolve"
          >
            {isPending ? "Resolving..." : "Mark Resolved"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
