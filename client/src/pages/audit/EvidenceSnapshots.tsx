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
  Camera,
  Shield,
  Archive,
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Trash2,
  Image,
  Link2,
} from "lucide-react";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";

const SNAPSHOT_TYPES = ["Screenshot", "Export", "Report", "Certificate"];
const STATUSES = ["Active", "Archived", "Superseded"];

const STATUS_COLORS: Record<string, string> = {
  Active: "bg-green-500/10 text-green-700 dark:text-green-400",
  Archived: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  Superseded: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

const emptyForm = {
  title: "",
  type: "Screenshot",
  sourceSystem: "",
  capturedDate: "",
  capturedBy: "",
  integrityHash: "",
  status: "Active",
  linkedControlId: "",
  retentionPeriod: "",
};

export function EvidenceSnapshotsContent() {
  return <EvidenceSnapshotsInner showPageChrome={false} />;
}

export default function EvidenceSnapshots() {
  return <EvidenceSnapshotsInner />;
}

function EvidenceSnapshotsInner({ showPageChrome = true }: { showPageChrome?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const { toast } = useToast();

  const {
    data: snapshots,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/evidence-snapshots"],
  });

  const { data: attestations } = useQuery<any[]>({
    queryKey: ["/api/blockchain-attestations"],
  });

  const attestedSourceIds = new Set(
    (attestations || [])
      .filter((a: any) => a.sourceType === "evidence_snapshot")
      .map((a: any) => String(a.sourceId)),
  );

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/audit-certification/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/evidence-snapshots"] }),
  });

  useEffect(() => {
    if (
      snapshots &&
      Array.isArray(snapshots) &&
      snapshots.length === 0 &&
      !seedMutation.isPending
    ) {
      seedMutation.mutate();
    }
  }, [snapshots]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/evidence-snapshots", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-snapshots"] });
      closeDialog();
      toast({ title: "Evidence snapshot created successfully" });
    },
    onError: () => toast({ title: "Failed to create snapshot", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) =>
      apiRequest("PATCH", `/api/evidence-snapshots/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-snapshots"] });
      closeDialog();
      toast({ title: "Snapshot updated successfully" });
    },
    onError: () => toast({ title: "Failed to update snapshot", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/evidence-snapshots/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-snapshots"] });
      toast({ title: "Snapshot deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete snapshot", variant: "destructive" }),
  });

  const attestMutation = useMutation({
    mutationFn: async (snap: any) => {
      const res = await apiRequest("POST", "/api/blockchain-attestations", {
        sourceType: "evidence_snapshot",
        sourceId: String(snap.id),
        sourceTitle: snap.title,
        network: "ethereum_sepolia",
      });
      const created = await res.json();
      await apiRequest("POST", `/api/blockchain-attestations/${created.id}/anchor`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      toast({ title: "Evidence anchored on Ethereum Sepolia" });
    },
    onError: () => toast({ title: "Failed to anchor evidence", variant: "destructive" }),
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      title: item.title || "",
      type: item.type || "Screenshot",
      sourceSystem: item.sourceSystem || "",
      description: item.description || "",
      capturedDate: item.capturedDate || "",
      capturedBy: item.capturedBy || "",
      integrityHash: item.integrityHash || "",
      status: item.status || "Active",
      linkedControlId: item.linkedControlId || "",
      retentionPeriod: item.retentionPeriod || "",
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
    snapshots?.filter(
      (s) =>
        s.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.sourceSystem?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const certConfig = getCertificationConfig("evidence-snapshots");

  const total = snapshots?.length || 0;
  const active = snapshots?.filter((s) => s.status === "Active").length || 0;
  const archived = snapshots?.filter((s) => s.status === "Archived").length || 0;
  const withHash = snapshots?.filter((s) => s.integrityHash).length || 0;

  if (isLoading) {
    return (
      <div
        className={showPageChrome ? "container mx-auto p-6 space-y-6" : "space-y-6"}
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
    <div className={showPageChrome ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showPageChrome && <PageBreadcrumb className="mb-4" />}
      {certConfig && (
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
                  ? withHash >= 1
                  : i === 2
                    ? total >= 1
                    : i === 3
                      ? total >= 3
                      : total >= 5,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={snapshots?.length ?? 0}
        />
      )}
      {showPageChrome && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Evidence Snapshots
          </h1>{" "}
          <p className="text-muted-foreground">
            Point-in-time evidence snapshots for audit readiness
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-snapshots">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Snapshots</CardTitle>
            <Camera className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-active-snapshots">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{active}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-archived-snapshots">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Archived</CardTitle>
            <Archive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{archived}</div>
          </CardContent>
        </Card>{" "}
        <Card data-testid="stat-verified-snapshots">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Integrity Hash</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{withHash}</div>
          </CardContent>
        </Card>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div className="relative flex-1 min-w-[200px]">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search snapshots..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-snapshots"
          />{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setForm({ ...emptyForm });
            setIsDialogOpen(true);
          }}
          data-testid="button-add-snapshots"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Snapshot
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
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead> <TableHead>Source System</TableHead>
              <TableHead>Captured Date</TableHead> <TableHead>Integrity Hash</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No snapshots found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((snap: any) => (
                <TableRow key={snap.id} data-testid={`row-snapshots-${snap.id}`}>
                  {" "}
                  <TableCell className="font-mono">{snap.id}</TableCell>{" "}
                  <TableCell className="font-medium">{snap.title}</TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline">{snap.type}</Badge>
                  </TableCell>{" "}
                  <TableCell>{snap.sourceSystem}</TableCell>{" "}
                  <TableCell>{snap.capturedDate}</TableCell>{" "}
                  <TableCell>
                    {" "}
                    {snap.integrityHash ? (
                      <div className="flex items-center gap-1">
                        {" "}
                        <Shield className="h-3 w-3 text-green-600 dark:text-green-400" />{" "}
                        <span className="font-mono text-xs truncate max-w-[120px]">
                          {snap.integrityHash}
                        </span>{" "}
                        {attestedSourceIds.has(String(snap.id)) && (
                          <Link2
                            className="h-3 w-3 text-blue-600 dark:text-blue-400"
                            data-testid={`icon-attested-${snap.id}`}
                          />
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">None</span>
                    )}
                  </TableCell>{" "}
                  <TableCell>
                    <Badge variant="outline" className={STATUS_COLORS[snap.status] || ""}>
                      {snap.status}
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
                        onClick={() => openEdit(snap)}
                        data-testid={`button-edit-snapshots-${snap.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => deleteMutation.mutate(snap.id)}
                        data-testid={`button-delete-snapshots-${snap.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Attest"
                        onClick={() => attestMutation.mutate(snap)}
                        disabled={
                          attestMutation.isPending || attestedSourceIds.has(String(snap.id))
                        }
                        data-testid={`button-attest-snapshots-${snap.id}`}
                      >
                        <Link2 className="h-4 w-4" />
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
          data-testid="dialog-add-snapshots"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editing ? "Edit Evidence Snapshot" : "Add Evidence Snapshot"}
            </DialogTitle>{" "}
            <DialogDescription>Capture point-in-time evidence for audit</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-testid="input-title"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Type</Label>{" "}
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger data-testid="select-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SNAPSHOT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              <Label>Source System</Label>
              <Input
                value={form.sourceSystem}
                onChange={(e) => setForm({ ...form, sourceSystem: e.target.value })}
                data-testid="input-source-system"
              />
            </div>{" "}
            <div className="space-y-2">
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
            <div className="space-y-2">
              <Label>Captured Date</Label>
              <Input
                type="date"
                value={form.capturedDate}
                onChange={(e) => setForm({ ...form, capturedDate: e.target.value })}
                data-testid="input-captured-date"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Captured By</Label>
              <Input
                value={form.capturedBy}
                onChange={(e) => setForm({ ...form, capturedBy: e.target.value })}
                data-testid="input-captured-by"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Integrity Hash</Label>
              <Input
                value={form.integrityHash}
                onChange={(e) => setForm({ ...form, integrityHash: e.target.value })}
                placeholder="SHA-256 hash"
                data-testid="input-integrity-hash"
              />
            </div>{" "}
            <div className="space-y-2">
              <Label>Linked Control ID</Label>
              <Input
                value={form.linkedControlId}
                onChange={(e) => setForm({ ...form, linkedControlId: e.target.value })}
                data-testid="input-linked-control-id"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Retention Period</Label>
              <Input
                value={form.retentionPeriod}
                onChange={(e) => setForm({ ...form, retentionPeriod: e.target.value })}
                placeholder="e.g., 3 years"
                data-testid="input-retention-period"
              />
            </div>{" "}
            <div className="col-span-2 space-y-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                data-testid="input-description"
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
