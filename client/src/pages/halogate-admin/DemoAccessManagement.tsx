import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Copy, Trash2, Link2, ExternalLink, Users } from "lucide-react";

interface DemoAccessLink {
  id: number;
  token: string;
  label: string;
  prospectName: string;
  prospectEmail?: string | null;
  expirationDays: number;
  expiresAt: string;
  revokedAt?: string | null;
  accessCount: number;
  createdAt: string;
}

interface LinkEntry {
  link: DemoAccessLink;
  isValid: boolean;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getStatus(entry: LinkEntry): "active" | "revoked" | "expired" {
  if (entry.link.revokedAt) return "revoked";
  if (!entry.isValid) return "expired";
  return "active";
}

function StatusBadge({ status }: { status: "active" | "revoked" | "expired" }) {
  if (status === "active") {
    return (
      <Badge
        variant="outline"
        className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
        data-testid="badge-status-active"
      >
        {" "}
        Active
      </Badge>
    );
  }
  if (status === "revoked") {
    return (
      <Badge
        variant="outline"
        className="bg-red-500/10 text-red-600 border-red-500/30"
        data-testid="badge-status-revoked"
      >
        {" "}
        Revoked
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="bg-amber-500/10 text-amber-600 border-amber-500/30"
      data-testid="badge-status-expired"
    >
      {" "}
      Expired
    </Badge>
  );
}

export default function DemoAccessManagement() {
  const { toast } = useToast();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newLink, setNewLink] = useState<{ url: string; label: string } | null>(null);
  const [confirmRevokeId, setConfirmRevokeId] = useState<number | null>(null);
  const [formLabel, setFormLabel] = useState("");
  const [formProspectName, setFormProspectName] = useState("");
  const [formProspectEmail, setFormProspectEmail] = useState("");
  const [formExpirationDays, setFormExpirationDays] = useState(30);

  const {
    data: links,
    isLoading,
    isError,
  } = useQuery<LinkEntry[]>({
    queryKey: ["/api/demo-access/admin/links"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: {
      label: string;
      prospectName: string;
      prospectEmail?: string;
      expirationDays?: number;
    }) => {
      const res = await apiRequest("POST", "/api/demo-access/admin/links", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/demo-access/admin/links"] });
      setShowCreateDialog(false);
      setNewLink({
        url: `https://www.halogate.io/demo/${data.link.token}`,
        label: data.link.label,
      });
      resetForm();
      toast({ title: "Demo link created", description: "Share the link with your partner" });
    },
    onError: (error) => {
      toast({
        title: "Failed to create link",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/demo-access/admin/links/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/demo-access/admin/links"] });
      toast({ title: "Demo link revoked" });
    },
    onError: (error) => {
      toast({
        title: "Failed to revoke link",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  function resetForm() {
    setFormLabel("");
    setFormProspectName("");
    setFormProspectEmail("");
    setFormExpirationDays(30);
  }

  function handleCreate() {
    if (!formLabel.trim() || !formProspectName.trim()) return;
    createMutation.mutate({
      label: formLabel.trim(),
      prospectName: formProspectName.trim(),
      prospectEmail: formProspectEmail.trim() || undefined,
      expirationDays: formExpirationDays,
    });
  }

  function handleCopyLink(token: string) {
    const url = `https://www.halogate.io/demo/${token}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link copied to clipboard" });
    });
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {" "}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            {" "}
            <Link2 className="h-6 w-6 text-primary" /> Demo Access Links
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="text-page-description">
            Create and manage demo access links for business partners and prospects
          </p>{" "}
        </div>{" "}
        <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-demo-link">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Create Demo Link
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Users className="h-5 w-5" /> Demo Links
          </CardTitle>{" "}
          <CardDescription>
            All demo access links with their status, usage, and expiration
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3" data-testid="loading-skeleton">
              {" "}
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-md bg-muted animate-pulse" />
              ))}
            </div>
          ) : !links || links.length === 0 ? (
            <div className="text-center py-12" data-testid="empty-state">
              {" "}
              <Link2 className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />{" "}
              <h3 className="text-lg font-medium text-muted-foreground">No demo links yet</h3>{" "}
              <p className="text-sm text-muted-foreground/70 mt-1 mb-4">
                Create your first demo access link to share with a prospect
              </p>{" "}
              <Button
                variant="outline"
                onClick={() => setShowCreateDialog(true)}
                data-testid="button-create-first-link"
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" /> Create Demo Link
              </Button>{" "}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {" "}
              <table className="w-full" data-testid="table-demo-links">
                {" "}
                <thead>
                  {" "}
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    {" "}
                    <th className="pb-3 pr-4 font-medium">Label</th>{" "}
                    <th className="pb-3 pr-4 font-medium">Prospect</th>{" "}
                    <th className="pb-3 pr-4 font-medium">Created</th>{" "}
                    <th className="pb-3 pr-4 font-medium">Expires</th>{" "}
                    <th className="pb-3 pr-4 font-medium">Accesses</th>{" "}
                    <th className="pb-3 pr-4 font-medium">Status</th>{" "}
                    <th className="pb-3 font-medium">Actions</th>{" "}
                  </tr>{" "}
                </thead>{" "}
                <tbody>
                  {" "}
                  {links.map((entry) => {
                    const status = getStatus(entry);
                    return (
                      <tr
                        key={entry.link.id}
                        className="border-b last:border-0"
                        data-testid={`row-demo-link-${entry.link.id}`}
                      >
                        {" "}
                        <td className="py-3 pr-4">
                          {" "}
                          <span className="font-medium" data-testid={`text-label-${entry.link.id}`}>
                            {" "}
                            {entry.link.label}
                          </span>{" "}
                        </td>{" "}
                        <td className="py-3 pr-4">
                          {" "}
                          <div>
                            {" "}
                            <span data-testid={`text-prospect-${entry.link.id}`}>
                              {" "}
                              {entry.link.prospectName}
                            </span>{" "}
                            {entry.link.prospectEmail && (
                              <span className="block text-xs text-muted-foreground">
                                {" "}
                                {entry.link.prospectEmail}
                              </span>
                            )}
                          </div>{" "}
                        </td>{" "}
                        <td
                          className="py-3 pr-4 text-sm text-muted-foreground"
                          data-testid={`text-created-${entry.link.id}`}
                        >
                          {" "}
                          {formatDate(entry.link.createdAt)}
                        </td>{" "}
                        <td
                          className="py-3 pr-4 text-sm text-muted-foreground"
                          data-testid={`text-expires-${entry.link.id}`}
                        >
                          {" "}
                          {formatDate(entry.link.expiresAt)}
                        </td>{" "}
                        <td
                          className="py-3 pr-4 text-sm"
                          data-testid={`text-access-count-${entry.link.id}`}
                        >
                          {" "}
                          {entry.link.accessCount}
                        </td>{" "}
                        <td className="py-3 pr-4">
                          {" "}
                          <StatusBadge status={status} />{" "}
                        </td>{" "}
                        <td className="py-3">
                          {" "}
                          <div className="flex items-center gap-1">
                            {" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCopyLink(entry.link.token)}
                              disabled={status === "revoked"}
                              data-testid={`button-copy-link-${entry.link.id}`}
                            >
                              {" "}
                              <Copy className="h-4 w-4" />{" "}
                            </Button>{" "}
                            {status === "active" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setConfirmRevokeId(entry.link.id)}
                                disabled={revokeMutation.isPending}
                                data-testid={`button-revoke-link-${entry.link.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4 text-destructive" />{" "}
                              </Button>
                            )}
                          </div>{" "}
                        </td>{" "}
                      </tr>
                    );
                  })}
                </tbody>{" "}
              </table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        {" "}
        <DialogContent data-testid="dialog-create-demo-link">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create Demo Link</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Generate a shareable demo access link for a business partner or prospect.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 pt-2">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="label">Label</Label>{" "}
              <Input
                id="label"
                placeholder="e.g., Q1 Partner Demo"
                value={formLabel}
                onChange={(e) => setFormLabel(e.target.value)}
                data-testid="input-label"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="prospectName">Prospect Name</Label>{" "}
              <Input
                id="prospectName"
                placeholder="e.g., Acme Corp"
                value={formProspectName}
                onChange={(e) => setFormProspectName(e.target.value)}
                data-testid="input-prospect-name"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="prospectEmail">Prospect Email (optional)</Label>{" "}
              <Input
                id="prospectEmail"
                type="email"
                placeholder="e.g., contact@acme.com"
                value={formProspectEmail}
                onChange={(e) => setFormProspectEmail(e.target.value)}
                data-testid="input-prospect-email"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="expirationDays">Expiration (days)</Label>{" "}
              <Input
                id="expirationDays"
                type="number"
                min={1}
                max={365}
                value={formExpirationDays}
                onChange={(e) => setFormExpirationDays(parseInt(e.target.value) || 30)}
                data-testid="input-expiration-days"
              />{" "}
            </div>{" "}
            <div className="flex justify-end gap-2 pt-2">
              {" "}
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateDialog(false);
                  resetForm();
                }}
                data-testid="button-cancel-create"
              >
                {" "}
                Cancel
              </Button>{" "}
              <Button
                onClick={handleCreate}
                disabled={!formLabel.trim() || !formProspectName.trim() || createMutation.isPending}
                data-testid="button-submit-create"
              >
                {" "}
                {createMutation.isPending ? "Creating..." : "Create Link"}
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog
        open={confirmRevokeId !== null}
        onOpenChange={(open) => !open && setConfirmRevokeId(null)}
      >
        {" "}
        <DialogContent data-testid="dialog-confirm-revoke">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Revoke Demo Link</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              This will immediately invalidate the link. The prospect will no longer be able to
              access the demo. This action cannot be undone.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="flex justify-end gap-2 pt-4">
            {" "}
            <Button
              variant="outline"
              onClick={() => setConfirmRevokeId(null)}
              data-testid="button-cancel-revoke"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              variant="destructive"
              onClick={() => {
                if (confirmRevokeId !== null) {
                  revokeMutation.mutate(confirmRevokeId);
                  setConfirmRevokeId(null);
                }
              }}
              disabled={revokeMutation.isPending}
              data-testid="button-confirm-revoke"
            >
              {" "}
              {revokeMutation.isPending ? "Revoking..." : "Revoke Link"}
            </Button>{" "}
          </div>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={!!newLink} onOpenChange={() => setNewLink(null)}>
        {" "}
        <DialogContent data-testid="dialog-link-created">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Demo Link Created</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Share this link with your prospect. They can use it to access the demo.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 pt-2">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Link for "{newLink?.label}"</Label>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <Input
                  readOnly
                  value={newLink?.url || ""}
                  className="font-mono text-sm"
                  data-testid="input-generated-url"
                />{" "}
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    if (newLink?.url) {
                      navigator.clipboard.writeText(newLink.url).then(() => {
                        toast({ title: "Link copied to clipboard" });
                      });
                    }
                  }}
                  data-testid="button-copy-generated-url"
                >
                  {" "}
                  <Copy className="h-4 w-4" />{" "}
                </Button>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex justify-end">
              {" "}
              <Button onClick={() => setNewLink(null)} data-testid="button-close-link-dialog">
                {" "}
                Done
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
