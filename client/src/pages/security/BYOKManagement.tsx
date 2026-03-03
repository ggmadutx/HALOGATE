import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Key,
  Shield,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Plus,
  Lock,
  Unlock,
  PenTool,
  XCircle,
  Clock,
  CheckCircle,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import type { ByokClientKey, ByokHandshakeEvent } from "@shared/schema";

function StatusBadge({ status }: { status: ByokClientKey["status"] }) {
  const config: Record<NonNullable<ByokClientKey["status"]>, { variant: "default" | "secondary" | "destructive" | "outline"; label: string; className?: string }> = {
    pending_verification: { variant: "secondary", label: "Pending Verification", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
    verified: { variant: "outline", label: "Verified", className: "border-blue-500 text-blue-600" },
    active: { variant: "default", label: "Active", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
    suspended: { variant: "secondary", label: "Suspended" },
    revoked: { variant: "destructive", label: "Revoked" },
    expired: { variant: "outline", label: "Expired" },
  };
  const { variant, label, className } = config[status || "pending_verification"];
  return (
    <Badge variant={variant} className={className} data-testid={`badge-status-${status}`}>
      {label}
    </Badge>
  );
}

function CapabilityIndicator({ label, supported, icon: Icon }: { label: string; supported: boolean; icon: React.ElementType }) {
  return (
    <div className={`flex items-center gap-1 text-sm ${supported ? "text-foreground" : "text-muted-foreground"}`}>
      <Icon className={`h-3.5 w-3.5 ${supported ? "text-green-600" : "text-muted-foreground/50"}`} />
      <span>{label}</span>
      {supported ? (
        <CheckCircle className="h-3 w-3 text-green-600" />
      ) : (
        <XCircle className="h-3 w-3 text-muted-foreground/50" />
      )}
    </div>
  );
}

function truncateArn(arn: string, maxLength: number = 40): string {
  if (arn.length <= maxLength) return arn;
  const parts = arn.split(":");
  if (parts.length >= 6) {
    const keyId = parts[parts.length - 1];
    const prefix = parts.slice(0, 4).join(":");
    return `${prefix}:...${keyId.slice(-12)}`;
  }
  return arn.slice(0, maxLength - 3) + "...";
}

export default function BYOKManagement() {
  const { toast } = useToast();
  const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [selectedKeyId, setSelectedKeyId] = useState<number | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [newKeyData, setNewKeyData] = useState({
    keyArn: "",
    keyAlias: "",
    keyUsage: "ENCRYPT_DECRYPT",
    supportsEncryption: true,
    supportsDecryption: true,
    supportsSigning: false,
  });

  const { data: keys = [], isLoading: keysLoading } = useQuery<ByokClientKey[]>({
    queryKey: ["/api/byok/keys"],
  });

  const { data: handshakeEvents = [], isLoading: eventsLoading } = useQuery<ByokHandshakeEvent[]>({
    queryKey: ["/api/byok/keys", selectedKeyId, "handshake-events"],
    enabled: selectedKeyId !== null,
  });

  const registerMutation = useMutation({
    mutationFn: async (data: typeof newKeyData) => {
      return apiRequest("POST", "/api/byok/keys/register", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/byok/keys"] });
      setRegisterDialogOpen(false);
      setNewKeyData({
        keyArn: "",
        keyAlias: "",
        keyUsage: "ENCRYPT_DECRYPT",
        supportsEncryption: true,
        supportsDecryption: true,
        supportsSigning: false,
      });
      toast({ title: "Key Registered", description: "BYOK key has been registered successfully. Run verification to activate." });
    },
    onError: (error: Error) => {
      toast({ title: "Registration Failed", description: error.message, variant: "destructive" });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (keyId: number) => {
      return apiRequest("POST", `/api/byok/keys/${keyId}/verify`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/byok/keys"] });
      if (selectedKeyId) {
        queryClient.invalidateQueries({ queryKey: ["/api/byok/keys", selectedKeyId, "handshake-events"] });
      }
      toast({ title: "Verification Started", description: "BYOK handshake verification is in progress." });
    },
    onError: (error: Error) => {
      toast({ title: "Verification Failed", description: error.message, variant: "destructive" });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async ({ keyId, reason }: { keyId: number; reason: string }) => {
      return apiRequest("POST", `/api/byok/keys/${keyId}/revoke`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/byok/keys"] });
      setRevokeDialogOpen(false);
      setRevokeReason("");
      toast({ title: "Key Revoked", description: "BYOK key has been revoked. HALOGATE can no longer use this key." });
    },
    onError: (error: Error) => {
      toast({ title: "Revocation Failed", description: error.message, variant: "destructive" });
    },
  });

  const handleOpenRevokeDialog = (keyId: number) => {
    setSelectedKeyId(keyId);
    setRevokeDialogOpen(true);
  };

  const handleViewHandshakeEvents = (keyId: number) => {
    setSelectedKeyId(keyId);
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
              BYOK Key Management
            </h1>
            <p className="text-muted-foreground">
              Bring Your Own Key for complete encryption key sovereignty. Register your AWS KMS keys to maintain full control over data encryption.
            </p>
          </div>
          <Dialog open={registerDialogOpen} onOpenChange={setRegisterDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-register-key">
                <Plus className="h-4 w-4 mr-1" />
                Register BYOK Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Register BYOK Key</DialogTitle>
                <DialogDescription>
                  Register your AWS KMS key for sovereign data encryption. The key must grant HALOGATE appropriate permissions.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="keyArn">Key ARN</Label>
                  <Input
                    id="keyArn"
                    value={newKeyData.keyArn}
                    onChange={(e) => setNewKeyData({ ...newKeyData, keyArn: e.target.value })}
                    placeholder="arn:aws:kms:us-east-1:123456789012:key/..."
                    data-testid="input-key-arn"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="keyAlias">Key Alias</Label>
                  <Input
                    id="keyAlias"
                    value={newKeyData.keyAlias}
                    onChange={(e) => setNewKeyData({ ...newKeyData, keyAlias: e.target.value })}
                    placeholder="e.g., my-compliance-key"
                    data-testid="input-key-alias"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Key Usage</Label>
                  <Select
                    value={newKeyData.keyUsage}
                    onValueChange={(v) => setNewKeyData({ ...newKeyData, keyUsage: v })}
                  >
                    <SelectTrigger data-testid="select-key-usage">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ENCRYPT_DECRYPT">Encrypt/Decrypt</SelectItem>
                      <SelectItem value="SIGN_VERIFY">Sign/Verify</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label>Key Capabilities</Label>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="supportsEncryption"
                        checked={newKeyData.supportsEncryption}
                        onCheckedChange={(checked) =>
                          setNewKeyData({ ...newKeyData, supportsEncryption: !!checked })
                        }
                        data-testid="checkbox-supports-encryption"
                      />
                      <Label htmlFor="supportsEncryption" className="font-normal">
                        Supports Encryption
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="supportsDecryption"
                        checked={newKeyData.supportsDecryption}
                        onCheckedChange={(checked) =>
                          setNewKeyData({ ...newKeyData, supportsDecryption: !!checked })
                        }
                        data-testid="checkbox-supports-decryption"
                      />
                      <Label htmlFor="supportsDecryption" className="font-normal">
                        Supports Decryption
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="supportsSigning"
                        checked={newKeyData.supportsSigning}
                        onCheckedChange={(checked) =>
                          setNewKeyData({ ...newKeyData, supportsSigning: !!checked })
                        }
                        data-testid="checkbox-supports-signing"
                      />
                      <Label htmlFor="supportsSigning" className="font-normal">
                        Supports Signing
                      </Label>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setRegisterDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => registerMutation.mutate(newKeyData)}
                  disabled={!newKeyData.keyArn || registerMutation.isPending}
                  data-testid="button-submit-register"
                >
                  {registerMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Key className="h-4 w-4 mr-1" />
                  )}
                  Register Key
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Active BYOK Keys
            </CardTitle>
            <CardDescription>
              Your registered encryption keys for data sovereignty
            </CardDescription>
          </CardHeader>
          <CardContent>
            {keysLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : keys.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Key className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No BYOK keys registered yet.</p>
                <p className="text-sm">Register your first key to enable sovereign encryption.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Key Alias</TableHead>
                    <TableHead>Key ARN</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Verified</TableHead>
                    <TableHead>Capabilities</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keys.map((key) => (
                    <TableRow key={key.id} data-testid={`row-key-${key.id}`}>
                      <TableCell className="font-medium">
                        {key.keyAlias || "Unnamed Key"}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {truncateArn(key.keyArn)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={key.status} />
                      </TableCell>
                      <TableCell>
                        {key.handshakeVerifiedAt ? (
                          <span className="text-sm" data-testid={`text-last-verified-${key.id}`}>
                            {formatDistanceToNow(new Date(key.handshakeVerifiedAt), { addSuffix: true })}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">Never</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-3">
                          <CapabilityIndicator
                            label="Encrypt"
                            supported={!!key.supportsEncryption}
                            icon={Lock}
                          />
                          <CapabilityIndicator
                            label="Decrypt"
                            supported={!!key.supportsDecryption}
                            icon={Unlock}
                          />
                          <CapabilityIndicator
                            label="Sign"
                            supported={!!key.supportsSigning}
                            icon={PenTool}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              handleViewHandshakeEvents(key.id);
                              verifyMutation.mutate(key.id);
                            }}
                            disabled={key.status === "revoked" || verifyMutation.isPending}
                            data-testid={`button-verify-${key.id}`}
                          >
                            <ShieldCheck className="h-4 w-4 mr-1" />
                            Verify
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleOpenRevokeDialog(key.id)}
                            disabled={key.status === "revoked"}
                            data-testid={`button-revoke-${key.id}`}
                          >
                            <AlertTriangle className="h-4 w-4 mr-1" />
                            Revoke
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Revoke BYOK Key
              </DialogTitle>
              <DialogDescription>
                This is a kill switch. Once revoked, HALOGATE will immediately stop using this key for any encryption or decryption operations. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="revokeReason">Reason for Revocation</Label>
                <Input
                  id="revokeReason"
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="e.g., Key rotation, suspected compromise..."
                  data-testid="input-revoke-reason"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRevokeDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (selectedKeyId) {
                    revokeMutation.mutate({ keyId: selectedKeyId, reason: revokeReason });
                  }
                }}
                disabled={!revokeReason || revokeMutation.isPending}
                data-testid="button-confirm-revoke"
              >
                {revokeMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4 mr-1" />
                )}
                Revoke Key
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Handshake Events
            </CardTitle>
            <CardDescription>
              3-point handshake verification history (Encrypt, Decrypt, Sign tests)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedKeyId === null ? (
              <div className="text-center py-8 text-muted-foreground">
                <ShieldCheck className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Select a key and run verification to see handshake events.</p>
              </div>
            ) : eventsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : handshakeEvents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <RefreshCw className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No handshake events yet for this key.</p>
                <p className="text-sm">Run verification to execute the 3-point handshake.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event Type</TableHead>
                    <TableHead>Test Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Latency</TableHead>
                    <TableHead>Performed By</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {handshakeEvents.map((event) => (
                    <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
                      <TableCell className="font-medium">{event.eventType}</TableCell>
                      <TableCell className="capitalize">{event.testType}</TableCell>
                      <TableCell>
                        <Badge
                          variant={event.status === "success" ? "default" : event.status === "skipped" ? "secondary" : "destructive"}
                          className={
                            event.status === "success"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : event.status === "skipped"
                              ? ""
                              : ""
                          }
                        >
                          {event.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {event.latencyMs ? `${event.latencyMs}ms` : "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {event.performedBy || "System"}
                      </TableCell>
                      <TableCell className="text-sm">
                        {event.performedAt
                          ? format(new Date(event.performedAt), "MMM d, yyyy HH:mm:ss")
                          : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}
