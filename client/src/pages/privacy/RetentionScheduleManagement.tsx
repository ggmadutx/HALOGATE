import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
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
  Plus,
  Search,
  Calendar,
  Database,
  Trash2,
  Shield,
  AlertTriangle,
  CheckCircle2,
  RefreshCcw,
  Clock,
} from "lucide-react";

const DISPOSAL_METHODS = [
  "Crypto-shredding",
  "Secure deletion (DoD 5220.22-M)",
  "Database purge",
  "Physical destruction",
  "Automated purge job",
  "Key destruction",
];

const LEGAL_BASES = [
  "Contractual necessity",
  "Legal/regulatory obligation",
  "Legitimate interest",
  "Consent",
  "Vital interest",
  "Public interest",
];

const DATA_CATEGORIES = [
  "Customer PII",
  "Transaction records",
  "Audit logs",
  "Support tickets",
  "Marketing consent data",
  "Employee records",
  "Blockchain evidence",
  "Vendor/processor data",
  "Biometric data",
  "Financial records",
];

export default function RetentionScheduleManagement() {
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");

  const {
    data: schedules = [],
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/retention-schedules"],
  });

  const { data: overdueReviews = [] } = useQuery<any[]>({
    queryKey: ["/api/retention-schedules", "overdue"],
    queryFn: () => fetch("/api/retention-schedules/overdue").then((r) => r.json()),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/retention-schedules", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/retention-schedules"] });
      setShowCreate(false);
      toast({ title: "Schedule Created", description: "Retention schedule has been added." });
    },
    onError: () =>
      toast({
        title: "Error",
        description: "Failed to create retention schedule",
        variant: "destructive",
      }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: any) =>
      apiRequest("PATCH", `/api/retention-schedules/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/retention-schedules"] });
      toast({ title: "Updated", description: "Retention schedule updated." });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to update", variant: "destructive" }),
  });

  const filtered = schedules.filter((s: any) => {
    if (!search) return true;
    return (
      s.dataCategory?.toLowerCase().includes(search.toLowerCase()) ||
      s.dataDescription?.toLowerCase().includes(search.toLowerCase())
    );
  });

  const stats = {
    total: schedules.length,
    active: schedules.filter((s: any) => s.status === "active").length,
    automated: schedules.filter((s: any) => s.isAutomatedEnforcement).length,
    overdueReviews: overdueReviews.length,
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
    <div className="space-y-6" data-testid="retention-schedule-management">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
            Retention Schedule Management
          </h1>
          <p className="text-muted-foreground mt-1">
            SOC 2 Controls: P5.1, P5.2, P5.3, P5.4 — Data retention, schedules, review, and
            automated enforcement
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
          <Button onClick={() => setShowCreate(true)} data-testid="button-create-schedule">
            <Plus className="mr-2 h-4 w-4" />
            Add Schedule
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Database className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-schedules">
                  {stats.total}
                </p>
                <p className="text-sm text-muted-foreground">Total Schedules</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-active-schedules">
                  {stats.active}
                </p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <RefreshCcw className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-automated-schedules">
                  {stats.automated}
                </p>
                <p className="text-sm text-muted-foreground">Automated Enforcement</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle
                className={`h-8 w-8 ${stats.overdueReviews > 0 ? "text-red-500" : "text-gray-400"}`}
              />
              <div>
                <p className="text-2xl font-bold" data-testid="text-overdue-reviews">
                  {stats.overdueReviews}
                </p>
                <p className="text-sm text-muted-foreground">Overdue Reviews</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Retention Schedules</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-64"
                data-testid="input-search-schedules"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Database className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No retention schedules defined</p>
              <p className="text-sm mt-1">
                Add a data category and its retention rules to get started
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data Category</TableHead>
                  <TableHead>Retention</TableHead>
                  <TableHead>Legal Basis</TableHead>
                  <TableHead>Disposal Method</TableHead>
                  <TableHead>Automated</TableHead>
                  <TableHead>Next Review</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((schedule: any) => {
                  const isOverdue =
                    schedule.nextReviewDate && new Date(schedule.nextReviewDate) < new Date();
                  return (
                    <TableRow key={schedule.id} data-testid={`row-schedule-${schedule.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{schedule.dataCategory}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {schedule.dataDescription}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {schedule.retentionPeriodDays >= 365
                          ? `${Math.round(schedule.retentionPeriodDays / 365)} year(s)`
                          : `${schedule.retentionPeriodDays} days`}
                      </TableCell>
                      <TableCell className="text-sm">{schedule.legalBasis}</TableCell>
                      <TableCell className="text-sm">{schedule.disposalMethod}</TableCell>
                      <TableCell>
                        <Badge variant={schedule.isAutomatedEnforcement ? "default" : "outline"}>
                          {schedule.isAutomatedEnforcement ? "Yes" : "Manual"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {schedule.nextReviewDate ? (
                          <span className={isOverdue ? "text-red-500 font-medium" : "text-sm"}>
                            {new Date(schedule.nextReviewDate).toLocaleDateString()}
                            {isOverdue && " (overdue)"}
                          </span>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={schedule.status === "active" ? "default" : "secondary"}>
                          {schedule.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateMutation.mutate({
                              id: schedule.id,
                              lastReviewDate: new Date().toISOString(),
                              nextReviewDate: new Date(Date.now() + 90 * 86400000).toISOString(),
                              reviewedBy: "current-user",
                            })
                          }
                          data-testid={`button-review-${schedule.id}`}
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          Mark Reviewed
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateScheduleDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={(data: any) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />
    </div>
  );
}

function CreateScheduleDialog({ open, onClose, onSubmit, isPending }: any) {
  const [form, setForm] = useState({
    dataCategory: "",
    dataDescription: "",
    retentionPeriodDays: 365,
    legalBasis: "",
    regulatoryReference: "",
    storageLocation: "",
    disposalMethod: "",
    isAutomatedEnforcement: false,
    automationNotes: "",
  });

  const handleSubmit = () => {
    if (!form.dataCategory || !form.dataDescription || !form.legalBasis || !form.disposalMethod)
      return;
    onSubmit({
      ...form,
      nextReviewDate: new Date(Date.now() + 90 * 86400000).toISOString(),
    });
    setForm({
      dataCategory: "",
      dataDescription: "",
      retentionPeriodDays: 365,
      legalBasis: "",
      regulatoryReference: "",
      storageLocation: "",
      disposalMethod: "",
      isAutomatedEnforcement: false,
      automationNotes: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Retention Schedule</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Data Category</Label>
            <Select
              value={form.dataCategory}
              onValueChange={(v) => setForm((f) => ({ ...f, dataCategory: v }))}
            >
              <SelectTrigger data-testid="select-data-category">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {DATA_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              value={form.dataDescription}
              onChange={(e) => setForm((f) => ({ ...f, dataDescription: e.target.value }))}
              rows={2}
              data-testid="input-data-description"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Retention Period (days)</Label>
              <Input
                type="number"
                value={form.retentionPeriodDays}
                onChange={(e) =>
                  setForm((f) => ({ ...f, retentionPeriodDays: parseInt(e.target.value) || 0 }))
                }
                data-testid="input-retention-days"
              />
            </div>
            <div>
              <Label>Legal Basis</Label>
              <Select
                value={form.legalBasis}
                onValueChange={(v) => setForm((f) => ({ ...f, legalBasis: v }))}
              >
                <SelectTrigger data-testid="select-legal-basis">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {LEGAL_BASES.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Disposal Method</Label>
              <Select
                value={form.disposalMethod}
                onValueChange={(v) => setForm((f) => ({ ...f, disposalMethod: v }))}
              >
                <SelectTrigger data-testid="select-disposal-method">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {DISPOSAL_METHODS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Storage Location</Label>
              <Input
                value={form.storageLocation}
                onChange={(e) => setForm((f) => ({ ...f, storageLocation: e.target.value }))}
                placeholder="e.g., AWS RDS, S3"
                data-testid="input-storage-location"
              />
            </div>
          </div>
          <div>
            <Label>Regulatory Reference</Label>
            <Input
              value={form.regulatoryReference}
              onChange={(e) => setForm((f) => ({ ...f, regulatoryReference: e.target.value }))}
              placeholder="e.g., GDPR Art. 5(1)(e)"
              data-testid="input-regulatory-ref"
            />
          </div>
          <div className="flex items-center gap-3">
            <Switch
              checked={form.isAutomatedEnforcement}
              onCheckedChange={(v) => setForm((f) => ({ ...f, isAutomatedEnforcement: v }))}
              data-testid="switch-automated"
            />
            <Label>Automated Enforcement</Label>
          </div>
          {form.isAutomatedEnforcement && (
            <div>
              <Label>Automation Notes</Label>
              <Textarea
                value={form.automationNotes}
                onChange={(e) => setForm((f) => ({ ...f, automationNotes: e.target.value }))}
                rows={2}
                placeholder="Describe the automated purge mechanism..."
                data-testid="input-automation-notes"
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending} data-testid="button-submit-schedule">
            {isPending ? "Creating..." : "Add Schedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
