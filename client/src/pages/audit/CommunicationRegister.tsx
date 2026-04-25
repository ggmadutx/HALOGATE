import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Search,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  Users,
  AlertTriangle,
} from "lucide-react";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";

const TYPES = ["Internal", "External"];
const FREQUENCIES = ["Ad-hoc", "Monthly", "Quarterly", "Annually"];
const STATUSES = ["Active", "Completed", "Pending"];

const STATUS_COLORS: Record<string, string> = {
  Active: "bg-green-500/10 text-green-700 dark:text-green-400",
  Completed: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

const TYPE_COLORS: Record<string, string> = {
  Internal: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  External: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
};

const emptyForm = {
  subject: "",
  type: "Internal",
  audience: "",
  frequency: "Ad-hoc",
  owner: "",
  method: "",
  lastCommunicatedDate: "",
  nextScheduledDate: "",
  status: "Pending",
  content: "",
};

export function CommunicationRegisterTab() {
  return <CommunicationRegister showHeader={false} />;
}

export default function CommunicationRegister({ showHeader = true }: { showHeader?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const { toast } = useToast();

  const {
    data: communications,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/communication-register"],
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/audit-certification/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/communication-register"] }),
  });

  useEffect(() => {
    if (
      communications &&
      Array.isArray(communications) &&
      communications.length === 0 &&
      !seedMutation.isPending
    ) {
      seedMutation.mutate();
    }
  }, [communications]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/communication-register", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communication-register"] });
      closeDialog();
      toast({ title: "Communication record created successfully" });
    },
    onError: () => toast({ title: "Failed to create record", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("PATCH", `/api/communication-register/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communication-register"] });
      closeDialog();
      toast({ title: "Communication record updated successfully" });
    },
    onError: () => toast({ title: "Failed to update record", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/communication-register/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communication-register"] });
      toast({ title: "Communication record deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete record", variant: "destructive" }),
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      subject: item.subject || "",
      type: item.type || "Internal",
      audience: item.audience || "",
      frequency: item.frequency || "Ad-hoc",
      owner: item.owner || "",
      description: item.description || "",
      method: item.method || "",
      lastCommunicatedDate: item.lastCommunicatedDate || "",
      nextScheduledDate: item.nextScheduledDate || "",
      status: item.status || "Pending",
      content: item.content || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      updateMutation.mutate({ ...form, id: editing.id });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered =
    communications?.filter(
      (c) =>
        c.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.owner?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.audience?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const certConfig = getCertificationConfig("communication-register");

  const total = communications?.length || 0;
  const active = communications?.filter((c) => c.status === "Active").length || 0;
  const internal = communications?.filter((c) => c.type === "Internal").length || 0;
  const pending = communications?.filter((c) => c.status === "Pending").length || 0;

  if (isLoading) {
    return (
      <div
        className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}
        data-testid="loading-skeleton"
      >
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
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
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {showHeader && certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? total >= 1
                : i === 1
                  ? total >= 1
                  : i === 2
                    ? total >= 3
                    : i === 3
                      ? active >= 1
                      : total >= 5,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={communications?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Communication Register
          </h1>{" "}
          <p className="text-muted-foreground">
            Track internal and external ISMS communications
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-communications">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-active-communications">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{active}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-internal-communications">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Internal</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{internal}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-pending-communications">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{pending}</div>
          </CardContent>
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="relative flex-1 min-w-[200px]">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search communications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-communications"
          />{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setForm({ ...emptyForm });
            setIsDialogOpen(true);
          }}
          data-testid="button-add-communications"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Communication
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>ID</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Type</TableHead> <TableHead>Audience</TableHead>
              <TableHead>Frequency</TableHead>
              <TableHead>Owner</TableHead> <TableHead>Last Communicated</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                  No communication records found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((comm: any) => (
                <TableRow key={comm.id} data-testid={`row-communications-${comm.id}`}>
                  {" "}
                  <TableCell className="font-mono">{comm.id}</TableCell>{" "}
                  <TableCell className="font-medium">{comm.subject}</TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline" className={TYPE_COLORS[comm.type] || ""}>
                      {comm.type}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>{comm.audience}</TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline">{comm.frequency}</Badge>
                  </TableCell>{" "}
                  <TableCell>{comm.owner}</TableCell>{" "}
                  <TableCell>{comm.lastCommunicatedDate}</TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline" className={STATUS_COLORS[comm.status] || ""}>
                      {comm.status}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => openEdit(comm)}
                        data-testid={`button-edit-communications-${comm.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => deleteMutation.mutate(comm.id)}
                        data-testid={`button-delete-communications-${comm.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        {" "}
        <DialogContent
          className="max-w-2xl max-h-[80vh] overflow-y-auto"
          data-testid="dialog-add-communications"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editing ? "Edit Communication Record" : "Add Communication Record"}
            </DialogTitle>{" "}
            <DialogDescription>Track ISMS communication activities</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              <Label>Subject</Label>
              <Input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                data-testid="input-subject"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Type</Label>{" "}
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger data-testid="select-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Audience</Label>
              <Input
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                data-testid="input-audience"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Frequency</Label>{" "}
              <Select
                value={form.frequency}
                onValueChange={(v) => setForm({ ...form, frequency: v })}
              >
                <SelectTrigger data-testid="select-frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCIES.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Owner</Label>
              <Input
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
                data-testid="input-owner"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Method</Label>
              <Input
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                placeholder="e.g., Email, Meeting, Newsletter"
                data-testid="input-method"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Last Communicated</Label>
              <Input
                type="date"
                value={form.lastCommunicatedDate}
                onChange={(e) => setForm({ ...form, lastCommunicatedDate: e.target.value })}
                data-testid="input-last-communicated"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Next Scheduled</Label>
              <Input
                type="date"
                value={form.nextScheduledDate}
                onChange={(e) => setForm({ ...form, nextScheduledDate: e.target.value })}
                data-testid="input-next-scheduled"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Status</Label>{" "}
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                data-testid="input-description"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Content</Label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                data-testid="input-content"
              />
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {" "}
              {editing ? "Update" : "Create"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
