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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Search,
  Send,
  CheckCircle2,
  Clock,
  ArrowRightLeft,
  Shield,
  Users,
  FileCheck,
  AlertCircle,
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  notified: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  confirmed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  verified: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  closed: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export default function DataCorrectionPropagation() {
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");

  const {
    data: corrections = [],
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/correction-propagations"],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/correction-propagations", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/correction-propagations"] });
      setShowCreate(false);
      toast({
        title: "Correction Created",
        description: "Data correction propagation record has been created.",
      });
    },
    onError: () =>
      toast({
        title: "Error",
        description: "Failed to create correction record",
        variant: "destructive",
      }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: any) =>
      apiRequest("PATCH", `/api/correction-propagations/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/correction-propagations"] });
      toast({ title: "Updated", description: "Correction record updated." });
    },
    onError: () =>
      toast({ title: "Error", description: "Failed to update", variant: "destructive" }),
  });

  const filtered = corrections.filter((c: any) => {
    if (!search) return true;
    return (
      c.ticketNumber?.toLowerCase().includes(search.toLowerCase()) ||
      c.dataSubjectName?.toLowerCase().includes(search.toLowerCase()) ||
      c.correctionDescription?.toLowerCase().includes(search.toLowerCase())
    );
  });

  const stats = {
    total: corrections.length,
    pending: corrections.filter((c: any) => c.status === "pending" || c.status === "in_progress")
      .length,
    awaitingConfirmation: corrections.filter((c: any) => c.status === "notified").length,
    verified: corrections.filter((c: any) => c.status === "verified" || c.status === "closed")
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
    <div className="space-y-6" data-testid="data-correction-propagation">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
            Data Correction Propagation
          </h1>
          <p className="text-muted-foreground mt-1">
            SOC 2 Control: P7.4 — Propagate data corrections to third parties who received the data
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
          <Button onClick={() => setShowCreate(true)} data-testid="button-create-correction">
            <Plus className="mr-2 h-4 w-4" />
            New Correction
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <ArrowRightLeft className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-corrections">
                  {stats.total}
                </p>
                <p className="text-sm text-muted-foreground">Total Corrections</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-pending-corrections">
                  {stats.pending}
                </p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Send className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-awaiting-confirmation">
                  {stats.awaitingConfirmation}
                </p>
                <p className="text-sm text-muted-foreground">Awaiting Confirmation</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <FileCheck className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-verified-corrections">
                  {stats.verified}
                </p>
                <p className="text-sm text-muted-foreground">Verified / Closed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Correction Propagation Register</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-64"
                data-testid="input-search-corrections"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ArrowRightLeft className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No correction propagations recorded</p>
              <p className="text-sm mt-1">
                Create a new correction record when data subject data is corrected
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket</TableHead>
                  <TableHead>Data Subject</TableHead>
                  <TableHead>Correction</TableHead>
                  <TableHead>Fields</TableHead>
                  <TableHead>Notifications</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((correction: any) => {
                  const recipients = Array.isArray(correction.thirdPartyRecipients)
                    ? correction.thirdPartyRecipients
                    : [];
                  return (
                    <TableRow key={correction.id} data-testid={`row-correction-${correction.id}`}>
                      <TableCell className="font-mono text-sm">{correction.ticketNumber}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{correction.dataSubjectName}</p>
                          <p className="text-xs text-muted-foreground">
                            {correction.dataSubjectEmail}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm max-w-[200px] truncate">
                        {correction.correctionDescription}
                      </TableCell>
                      <TableCell className="text-sm">{correction.fieldsAffected}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span className="text-sm">
                            {correction.notificationsConfirmed || 0}/
                            {correction.notificationsSent || 0}
                          </span>
                          {recipients.length > 0 && (
                            <span className="text-xs text-muted-foreground">
                              ({recipients.length} parties)
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={STATUS_COLORS[correction.status || "pending"]}
                          variant="outline"
                        >
                          {(correction.status || "pending").replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {correction.status === "pending" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                updateMutation.mutate({
                                  id: correction.id,
                                  status: "notified",
                                  notificationsSent: recipients.length,
                                })
                              }
                              data-testid={`button-send-${correction.id}`}
                            >
                              <Send className="h-3 w-3 mr-1" />
                              Send Notifications
                            </Button>
                          )}
                          {correction.status === "notified" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600"
                              onClick={() =>
                                updateMutation.mutate({
                                  id: correction.id,
                                  status: "verified",
                                  notificationsConfirmed: recipients.length,
                                  verifiedBy: "current-user",
                                })
                              }
                              data-testid={`button-verify-${correction.id}`}
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Verify Complete
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateCorrectionDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={(data: any) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />
    </div>
  );
}

function CreateCorrectionDialog({ open, onClose, onSubmit, isPending }: any) {
  const [form, setForm] = useState({
    dataSubjectName: "",
    dataSubjectEmail: "",
    correctionDescription: "",
    fieldsAffected: "",
    recipients: [{ name: "", email: "", notified: false, confirmedAt: null }],
  });

  const addRecipient = () => {
    setForm((f) => ({
      ...f,
      recipients: [...f.recipients, { name: "", email: "", notified: false, confirmedAt: null }],
    }));
  };

  const updateRecipient = (idx: number, field: string, value: string) => {
    setForm((f) => ({
      ...f,
      recipients: f.recipients.map((r, i) => (i === idx ? { ...r, [field]: value } : r)),
    }));
  };

  const removeRecipient = (idx: number) => {
    setForm((f) => ({ ...f, recipients: f.recipients.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = () => {
    if (
      !form.dataSubjectName ||
      !form.dataSubjectEmail ||
      !form.correctionDescription ||
      !form.fieldsAffected
    )
      return;
    const validRecipients = form.recipients.filter((r) => r.name && r.email);
    onSubmit({
      dataSubjectName: form.dataSubjectName,
      dataSubjectEmail: form.dataSubjectEmail,
      correctionDescription: form.correctionDescription,
      fieldsAffected: form.fieldsAffected,
      thirdPartyRecipients: validRecipients,
    });
    setForm({
      dataSubjectName: "",
      dataSubjectEmail: "",
      correctionDescription: "",
      fieldsAffected: "",
      recipients: [{ name: "", email: "", notified: false, confirmedAt: null }],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Data Correction Propagation</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Data Subject Name</Label>
              <Input
                value={form.dataSubjectName}
                onChange={(e) => setForm((f) => ({ ...f, dataSubjectName: e.target.value }))}
                data-testid="input-subject-name"
              />
            </div>
            <div>
              <Label>Data Subject Email</Label>
              <Input
                type="email"
                value={form.dataSubjectEmail}
                onChange={(e) => setForm((f) => ({ ...f, dataSubjectEmail: e.target.value }))}
                data-testid="input-subject-email"
              />
            </div>
          </div>
          <div>
            <Label>Correction Description</Label>
            <Textarea
              value={form.correctionDescription}
              onChange={(e) => setForm((f) => ({ ...f, correctionDescription: e.target.value }))}
              rows={3}
              placeholder="Describe what data was corrected..."
              data-testid="input-correction-desc"
            />
          </div>
          <div>
            <Label>Fields Affected</Label>
            <Input
              value={form.fieldsAffected}
              onChange={(e) => setForm((f) => ({ ...f, fieldsAffected: e.target.value }))}
              placeholder="e.g., email, name, address"
              data-testid="input-fields-affected"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Third-Party Recipients</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addRecipient}
                data-testid="button-add-recipient"
              >
                <Plus className="h-3 w-3 mr-1" /> Add
              </Button>
            </div>
            <div className="space-y-2">
              {form.recipients.map((r, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <Input
                    placeholder="Company name"
                    value={r.name}
                    onChange={(e) => updateRecipient(idx, "name", e.target.value)}
                    className="flex-1"
                    data-testid={`input-recipient-name-${idx}`}
                  />
                  <Input
                    placeholder="Email"
                    value={r.email}
                    onChange={(e) => updateRecipient(idx, "email", e.target.value)}
                    className="flex-1"
                    data-testid={`input-recipient-email-${idx}`}
                  />
                  {form.recipients.length > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeRecipient(idx)}
                    >
                      <AlertCircle className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              These parties will be notified of the correction. Verification attestation routes to
              Governance Sign-Off.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            data-testid="button-submit-correction"
          >
            {isPending ? "Creating..." : "Create Correction Record"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
