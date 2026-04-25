import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { asArray } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Key,
  Shield,
  RotateCw,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  RefreshCw,
  Eye,
  XCircle,
  Lock,
  Unlock,
  Server,
  Activity,
  FileText,
  AlertCircle,
  Search,
  Download,
  Cloud,
  Loader2,
  KeyRound,
  Database,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import FileEncryptionManagement from "./FileEncryptionManagement";

interface TenantCMK {
  id: string;
  keyId: string;
  tenantId: string;
  tenantName: string;
  alias: string;
  keyType: "AES-256" | "RSA-2048" | "RSA-4096";
  keyUsage: "ENCRYPT_DECRYPT" | "SIGN_VERIFY";
  status: "enabled" | "disabled" | "pending_deletion" | "deleted";
  rotationEnabled: boolean;
  lastRotatedAt: string | null;
  nextRotationAt: string | null;
  createdAt: string;
  createdBy: string;
  deletionScheduledAt: string | null;
  deletedAt: string | null;
  metadata: {
    region: string;
    fipsCompliant: boolean;
    hsmType: "STANDARD" | "HSM";
    tags: Record<string, string>;
  };
}

interface KMSAuditEvent {
  id: string;
  timestamp: string;
  eventType: string;
  keyId: string;
  keyAlias: string;
  tenantId: string;
  performedBy: string;
  sourceIp: string;
  userAgent: string;
  status: "success" | "failure";
  errorMessage?: string;
  details: Record<string, unknown>;
}

interface KMSHealthStatus {
  provider: string;
  region: string;
  status: "healthy" | "degraded" | "unavailable";
  latencyMs: number;
  lastChecked: string;
  cachedKeysCount: number;
  cacheHitRate: number;
}

interface EmergencyEvent {
  id: string;
  type: "accidental_deletion" | "suspected_compromise" | "tenant_escalation";
  severity: "P1" | "P2" | "P3";
  keyId: string;
  tenantId: string;
  tenantName: string;
  reportedAt: string;
  reportedBy: string;
  status: "open" | "investigating" | "resolved" | "escalated";
  resolution?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  actions: {
    action: string;
    performedAt: string;
    performedBy: string;
    result: string;
  }[];
}

interface KMSStats {
  totalKeys: number;
  activeKeys: number;
  pendingDeletion: number;
  rotationEnabledKeys: number;
  keysRotatedLast30Days: number;
  accessDeniedLast24h: number;
  decryptCallsLast24h: number;
  openEmergencies: number;
  averageKeyAge: number;
  complianceScore: number;
}

interface AWSSecurityStatus {
  initialized: boolean;
  kms: {
    connected: boolean;
    region: string;
    lastChecked: string;
    keysCount: number;
  };
  secretsManager: {
    connected: boolean;
    region: string;
    lastChecked: string;
    secretsCount: number;
  };
}

interface AWSKMSKey {
  keyId: string;
  keyArn: string;
  alias: string;
  description: string;
  keyState: string;
  keyUsage: string;
  keySpec: string;
  creationDate: string;
  rotationEnabled: boolean;
  deletionDate?: string;
}

interface AWSSecret {
  arn: string;
  name: string;
  description: string;
  lastChangedDate: string;
  lastAccessedDate: string;
  rotationEnabled: boolean;
  tags: Record<string, string>;
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  variant,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
  variant?: "default" | "warning" | "danger" | "success";
}) {
  const variantStyles = {
    default: "",
    warning: "border-yellow-500/30",
    danger: "border-red-500/30",
    success: "border-green-500/30",
  };
  return (
    <Card className={variantStyles[variant || "default"]}>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        {" "}
        <CardTitle className="text-sm font-medium">{title}</CardTitle>{" "}
        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div
          className="text-2xl font-bold"
          data-testid={`text-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}
        >
          {value}
        </div>{" "}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>{" "}
    </Card>
  );
}

function KeyStatusBadge({ status }: { status: TenantCMK["status"] }) {
  const variants: Record<
    TenantCMK["status"],
    {
      variant: "default" | "secondary" | "outline" | "destructive";
      label: string;
      icon: React.ElementType;
    }
  > = {
    enabled: { variant: "default", label: "Enabled", icon: CheckCircle },
    disabled: { variant: "secondary", label: "Disabled", icon: XCircle },
    pending_deletion: { variant: "destructive", label: "Pending Deletion", icon: Clock },
    deleted: { variant: "outline", label: "Deleted", icon: Trash2 },
  };
  const { variant, label, icon: Icon } = variants[status];
  return (
    <Badge variant={variant} className="gap-1">
      {" "}
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  );
}

function HSMBadge({ type }: { type: "STANDARD" | "HSM" }) {
  if (type === "HSM") {
    return (
      <Badge variant="outline" className="gap-1">
        <Shield className="h-3 w-3" /> FIPS HSM
      </Badge>
    );
  }
  return <Badge variant="secondary">Standard</Badge>;
}

function SeverityBadge({ severity }: { severity: "P1" | "P2" | "P3" }) {
  const variants: Record<
    string,
    { variant: "destructive" | "default" | "secondary"; label: string }
  > = {
    P1: { variant: "destructive", label: "P1 - Critical" },
    P2: { variant: "default", label: "P2 - High" },
    P3: { variant: "secondary", label: "P3 - Medium" },
  };
  const { variant, label } = variants[severity];
  return <Badge variant={variant}>{label}</Badge>;
}

export default function KMSManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedKey, setSelectedKey] = useState<TenantCMK | null>(null);
  const [keyDetailsOpen, setKeyDetailsOpen] = useState(false);
  const [createKeyOpen, setCreateKeyOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [newKeyData, setNewKeyData] = useState({
    tenantId: "",
    tenantName: "",
    region: "us-east-2",
    slaTier: "standard",
  });
  const [emergencyData, setEmergencyData] = useState({
    type: "suspected_compromise" as EmergencyEvent["type"],
    keyId: "",
  });
  const [awsCreateKeyOpen, setAwsCreateKeyOpen] = useState(false);
  const [newAwsKeyData, setNewAwsKeyData] = useState({ alias: "" });

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery<KMSStats>({
    queryKey: ["/api/platform/kms/stats"],
  });

  const { data: health } = useQuery<KMSHealthStatus>({
    queryKey: ["/api/platform/kms/health"],
    refetchInterval: 30000,
  });

  const {
    data: keysData,
    isLoading: keysLoading,
    isError: keysError,
  } = useQuery<TenantCMK[]>({
    queryKey: ["/api/platform/kms/keys"],
  });
  const keys = asArray<TenantCMK>(keysData);

  const { data: auditEventsData } = useQuery<KMSAuditEvent[]>({
    queryKey: ["/api/platform/kms/audit"],
  });
  const auditEvents = asArray<KMSAuditEvent>(auditEventsData);

  const { data: emergenciesData } = useQuery<EmergencyEvent[]>({
    queryKey: ["/api/platform/kms/emergencies"],
  });
  const emergencies = asArray<EmergencyEvent>(emergenciesData);

  const { data: accessDeniedData } = useQuery<KMSAuditEvent[]>({
    queryKey: ["/api/platform/kms/audit/access-denied"],
  });
  const accessDenied = asArray<KMSAuditEvent>(accessDeniedData);

  const {
    data: awsStatus,
    isLoading: awsStatusLoading,
    isError: awsStatusError,
    refetch: refetchAwsStatus,
  } = useQuery<AWSSecurityStatus>({
    queryKey: ["/api/platform/aws-security/status"],
    refetchInterval: 60000,
  });

  const {
    data: awsKeysData,
    isLoading: awsKeysLoading,
    isError: awsKeysError,
    refetch: refetchAwsKeys,
  } = useQuery<AWSKMSKey[]>({
    queryKey: ["/api/platform/aws-security/kms/keys"],
    enabled: awsStatus?.initialized ?? false,
  });
  const awsKeys = asArray<AWSKMSKey>(awsKeysData);

  const {
    data: awsSecretsData,
    isLoading: awsSecretsLoading,
    isError: awsSecretsError,
    refetch: refetchAwsSecrets,
  } = useQuery<AWSSecret[]>({
    queryKey: ["/api/platform/aws-security/secrets"],
    enabled: awsStatus?.initialized ?? false,
  });
  const awsSecrets = asArray<AWSSecret>(awsSecretsData);

  const initializeAwsMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/platform/aws-security/initialize");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/aws-security/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/aws-security/kms/keys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/aws-security/secrets"] });
      toast({ title: "AWS Connected", description: "connected to AWS KMS and Secrets Manager" });
    },
    onError: (error: Error) => {
      toast({ title: "Connection Failed", description: error.message, variant: "destructive" });
    },
  });

  const createAwsKeyMutation = useMutation({
    mutationFn: async (data: { alias: string; description: string; keyUsage?: string }) => {
      return apiRequest("POST", "/api/platform/aws-security/kms/keys", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/aws-security/kms/keys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/aws-security/status"] });
      setAwsCreateKeyOpen(false);
      setNewAwsKeyData({ alias: "" });
      toast({ title: "AWS Key Created", description: "New KMS key created in AWS." });
    },
    onError: (error: Error) => {
      toast({ title: "Key Creation Failed", description: error.message, variant: "destructive" });
    },
  });

  const enableAwsRotationMutation = useMutation({
    mutationFn: async (keyId: string) => {
      return apiRequest("POST", `/api/platform/aws-security/kms/keys/${keyId}/enable-rotation`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/aws-security/kms/keys"] });
      toast({ title: "Rotation Enabled", description: "Annual key rotation enabled." });
    },
  });

  const createKeyMutation = useMutation({
    mutationFn: async (data: typeof newKeyData) => {
      return apiRequest("POST", "/api/platform/kms/keys", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/keys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/stats"] });
      setCreateKeyOpen(false);
      setNewKeyData({ tenantId: "", tenantName: "", region: "us-east-2", slaTier: "standard" });
      toast({
        title: "Key Created",
        description: "New tenant CMK has been provisioned successfully.",
      });
    },
  });

  const rotateKeyMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      return apiRequest("POST", `/api/platform/kms/keys/${id}/rotate`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/keys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/audit"] });
      toast({ title: "Key Rotated", description: "Key rotation completed successfully." });
    },
  });

  const enableKeyMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/platform/kms/keys/${id}/enable`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/keys"] });
      toast({ title: "Key Enabled", description: "Key enabled." });
    },
  });

  const disableKeyMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/platform/kms/keys/${id}/disable`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/keys"] });
      toast({ title: "Key Disabled", description: "Key disabled." });
    },
  });

  const scheduleDeleteMutation = useMutation({
    mutationFn: async ({ id, gracePeriodDays }: { id: string; gracePeriodDays: number }) => {
      return apiRequest("POST", `/api/platform/kms/keys/${id}/schedule-deletion`, {
        gracePeriodDays,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/keys"] });
      setKeyDetailsOpen(false);
      toast({
        title: "Deletion Scheduled",
        description: "Key will be deleted after the grace period.",
      });
    },
  });

  const cancelDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/platform/kms/keys/${id}/cancel-deletion`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/keys"] });
      toast({ title: "Deletion Cancelled", description: "Key deletion cancelled." });
    },
  });

  const createEmergencyMutation = useMutation({
    mutationFn: async (data: typeof emergencyData) => {
      return apiRequest("POST", "/api/platform/kms/emergencies", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/emergencies"] });
      setEmergencyOpen(false);
      toast({ title: "Emergency Created", description: "Emergency incident has been logged." });
    },
  });

  const resolveEmergencyMutation = useMutation({
    mutationFn: async ({ id, resolution }: { id: string; resolution: string }) => {
      return apiRequest("POST", `/api/platform/kms/emergencies/${id}/resolve`, { resolution });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/kms/emergencies"] });
      toast({ title: "Emergency Resolved", description: "Emergency has been resolved." });
    },
  });

  const activeKeys = keys.filter((k) => k.status === "enabled");
  const pendingDeletionKeys = keys.filter((k) => k.status === "pending_deletion");
  const openEmergencies = emergencies.filter(
    (e) => e.status === "open" || e.status === "investigating",
  );

  return (
    <ScrollArea className="h-full">
      {" "}
      <div className="space-y-6">
        {" "}
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
              Cloud KMS Management
            </h1>{" "}
            <p className="text-muted-foreground">
              Multi-tenant encryption key lifecycle management with
            </p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            {health && (
              <Badge
                variant={health.status === "healthy" ? "default" : "destructive"}
                className="gap-1"
              >
                {" "}
                <Activity className="h-3 w-3" /> {health.provider} {health.status}
              </Badge>
            )}
            <Dialog open={emergencyOpen} onOpenChange={setEmergencyOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button variant="destructive" size="sm" data-testid="button-report-emergency">
                  {" "}
                  <AlertTriangle className="h-4 w-4 mr-1" /> Report Emergency
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Report KMS Emergency</DialogTitle>{" "}
                  <DialogDescription>
                    Report a security incident or key-related emergency
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Emergency Type</Label>{" "}
                    <Select
                      value={emergencyData.type}
                      onValueChange={(v) =>
                        setEmergencyData({ ...emergencyData, type: v as EmergencyEvent["type"] })
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-emergency-type">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="suspected_compromise">
                          Suspected Key Compromise
                        </SelectItem>{" "}
                        <SelectItem value="accidental_deletion">Accidental Deletion</SelectItem>{" "}
                        <SelectItem value="tenant_escalation">Tenant Escalation</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Affected Key</Label>{" "}
                    <Select
                      value={emergencyData.keyId}
                      onValueChange={(v) => setEmergencyData({ ...emergencyData, keyId: v })}
                    >
                      {" "}
                      <SelectTrigger data-testid="select-emergency-key">
                        {" "}
                        <SelectValue placeholder="Select key" />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        {keys
                          .filter((k) => k.status !== "deleted")
                          .map((key) => (
                            <SelectItem key={key.id} value={key.id}>
                              {key.tenantName} ({key.alias})
                            </SelectItem>
                          ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button variant="outline" onClick={() => setEmergencyOpen(false)}>
                    Cancel
                  </Button>{" "}
                  <Button
                    variant="destructive"
                    onClick={() => createEmergencyMutation.mutate(emergencyData)}
                    disabled={!emergencyData.keyId}
                    data-testid="button-submit-emergency"
                  >
                    {" "}
                    Report Emergency
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
            <Dialog open={createKeyOpen} onOpenChange={setCreateKeyOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-create-key">
                  {" "}
                  <Plus className="h-4 w-4 mr-1" /> Create Key
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Create Tenant CMK</DialogTitle>{" "}
                  <DialogDescription>
                    Provision a new Customer Master Key for tenant data encryption
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="tenantId">Tenant ID</Label>{" "}
                    <Input
                      id="tenantId"
                      value={newKeyData.tenantId}
                      onChange={(e) => setNewKeyData({ ...newKeyData, tenantId: e.target.value })}
                      placeholder="e.g., onb-004"
                      data-testid="input-tenant-id"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="tenantName">Tenant Name</Label>{" "}
                    <Input
                      id="tenantName"
                      value={newKeyData.tenantName}
                      onChange={(e) => setNewKeyData({ ...newKeyData, tenantName: e.target.value })}
                      placeholder="e.g., Acme Corp"
                      data-testid="input-tenant-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Region</Label>{" "}
                    <Select
                      value={newKeyData.region}
                      onValueChange={(v) => setNewKeyData({ ...newKeyData, region: v })}
                    >
                      {" "}
                      <SelectTrigger data-testid="select-region">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="us-east-1">US East (N. Virginia)</SelectItem>{" "}
                        <SelectItem value="us-west-2">US West (Oregon)</SelectItem>{" "}
                        <SelectItem value="eu-west-1">EU (Ireland)</SelectItem>{" "}
                        <SelectItem value="eu-central-1">EU (Frankfurt)</SelectItem>{" "}
                        <SelectItem value="ap-southeast-1">
                          Asia Pacific (Singapore)
                        </SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>SLA Tier</Label>{" "}
                    <Select
                      value={newKeyData.slaTier}
                      onValueChange={(v) => setNewKeyData({ ...newKeyData, slaTier: v })}
                    >
                      {" "}
                      <SelectTrigger data-testid="select-sla-tier">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="bronze">Bronze</SelectItem>{" "}
                        <SelectItem value="silver">Silver</SelectItem>{" "}
                        <SelectItem value="gold">Gold</SelectItem>{" "}
                        <SelectItem value="platinum">Platinum</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button variant="outline" onClick={() => setCreateKeyOpen(false)}>
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={() => createKeyMutation.mutate(newKeyData)}
                    disabled={!newKeyData.tenantId || !newKeyData.tenantName}
                    data-testid="button-submit-create-key"
                  >
                    {" "}
                    Create Key
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
        </div>{" "}
        {openEmergencies.length > 0 && (
          <Alert variant="destructive">
            {" "}
            <AlertTriangle className="h-4 w-4" /> <AlertTitle>Active Emergencies</AlertTitle>{" "}
            <AlertDescription>
              {" "}
              There are {openEmergencies.length} open emergency incident(s) requiring immediate
              attention.
            </AlertDescription>{" "}
          </Alert>
        )}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="overview" data-testid="tab-overview">
              Overview
            </TabsTrigger>{" "}
            <TabsTrigger value="keys" data-testid="tab-keys">
              Keys
            </TabsTrigger>{" "}
            <TabsTrigger value="audit" data-testid="tab-audit">
              Audit Log
            </TabsTrigger>{" "}
            <TabsTrigger value="emergencies" data-testid="tab-emergencies">
              {" "}
              Emergencies
              {openEmergencies.length > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {openEmergencies.length}
                </Badge>
              )}
            </TabsTrigger>{" "}
            <TabsTrigger value="security" data-testid="tab-security">
              Security
            </TabsTrigger>{" "}
            <TabsTrigger value="aws" data-testid="tab-aws">
              {" "}
              <Cloud className="h-4 w-4 mr-1" /> AWS
            </TabsTrigger>{" "}
            <TabsTrigger value="file-encryption" data-testid="tab-file-encryption">
              {" "}
              File Encryption
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="overview" className="space-y-6 mt-4">
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {" "}
              <StatCard
                title="Active Keys"
                value={stats?.activeKeys || 0}
                icon={Key}
                description="Enabled tenant CMKs"
              />{" "}
              <StatCard
                title="Rotation Enabled"
                value={stats?.rotationEnabledKeys || 0}
                icon={RotateCw}
                description="Auto-rotation configured"
                variant="success"
              />{" "}
              <StatCard
                title="Pending Deletion"
                value={stats?.pendingDeletion || 0}
                icon={Trash2}
                description="In grace period"
                variant={stats?.pendingDeletion ? "warning" : "default"}
              />{" "}
              <StatCard
                title="Compliance Score"
                value={`${stats?.complianceScore || 0}%`}
                icon={Shield}
                description="Key management compliance"
                variant={
                  stats?.complianceScore && stats.complianceScore >= 80 ? "success" : "warning"
                }
              />{" "}
            </div>{" "}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {" "}
              <StatCard
                title="Decrypt Calls (24h)"
                value={stats?.decryptCallsLast24h || 0}
                icon={Lock}
                description="Successful decryptions"
              />{" "}
              <StatCard
                title="Access Denied (24h)"
                value={stats?.accessDeniedLast24h || 0}
                icon={XCircle}
                description="Failed access attempts"
                variant={stats?.accessDeniedLast24h ? "danger" : "default"}
              />{" "}
              <StatCard
                title="Keys Rotated (30d)"
                value={stats?.keysRotatedLast30Days || 0}
                icon={RefreshCw}
                description="Recent rotations"
              />{" "}
              <StatCard
                title="Open Emergencies"
                value={stats?.openEmergencies || 0}
                icon={AlertTriangle}
                description="Active incidents"
                variant={stats?.openEmergencies ? "danger" : "default"}
              />{" "}
            </div>{" "}
            {health && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base">KMS Provider Status</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Provider</p>{" "}
                      <p className="font-medium">{health.provider}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Region</p>{" "}
                      <p className="font-medium">{health.region}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Latency</p>{" "}
                      <p className="font-medium">{health.latencyMs}ms</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm text-muted-foreground">Cache Hit Rate</p>{" "}
                      <p className="font-medium">{(health.cacheHitRate * 100).toFixed(1)}%</p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {pendingDeletionKeys.length > 0 && (
              <Card className="border-yellow-500/30">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Clock className="h-4 w-4 text-yellow-500" /> Keys Pending Deletion
                  </CardTitle>{" "}
                  <CardDescription>Keys scheduled for deletion after grace</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    {pendingDeletionKeys.map((key) => (
                      <div
                        key={key.id}
                        className="flex items-center justify-between gap-4 p-2 bg-muted/50 rounded-md"
                      >
                        {" "}
                        <div>
                          {" "}
                          <p className="font-medium">{key.tenantName}</p>{" "}
                          <p className="text-sm text-muted-foreground">{key.alias}</p>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            Deletes{" "}
                            {key.deletionScheduledAt
                              ? formatDistanceToNow(new Date(key.deletionScheduledAt), {
                                  addSuffix: true,
                                })
                              : "soon"}
                          </p>{" "}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => cancelDeleteMutation.mutate(key.id)}
                            data-testid={`button-cancel-delete-${key.id}`}
                          >
                            {" "}
                            Cancel Deletion
                          </Button>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </TabsContent>{" "}
          <TabsContent value="keys" className="space-y-4 mt-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">Tenant CMKs</CardTitle>{" "}
                <CardDescription>All encryption keys across tenants</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Tenant</TableHead> <TableHead>Alias</TableHead>{" "}
                      <TableHead>Type</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>HSM</TableHead> <TableHead>Rotation</TableHead>{" "}
                      <TableHead>Last Rotated</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {keysLoading ? (
                      <TableRow>
                        {" "}
                        <TableCell colSpan={8} className="text-center py-8">
                          {" "}
                          <div className="flex items-center justify-center gap-2">
                            {" "}
                            <Loader2 className="h-4 w-4 animate-spin" />{" "}
                            <span className="text-muted-foreground">Loading keys...</span>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ) : keys.length === 0 ? (
                      <TableRow>
                        {" "}
                        <TableCell colSpan={8} className="text-center py-8">
                          {" "}
                          <div className="text-muted-foreground">
                            {" "}
                            <Key className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                            <p>No encryption keys found</p>{" "}
                            <p className="text-sm">Create a new tenant CMK to get started</p>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ) : (
                      keys.map((key) => (
                        <TableRow key={key.id} data-testid={`row-key-${key.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <p className="font-medium">{key.tenantName}</p>{" "}
                              <p className="text-xs text-muted-foreground">{key.tenantId}</p>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell className="font-mono text-xs">{key.alias}</TableCell>{" "}
                          <TableCell>{key.keyType}</TableCell>{" "}
                          <TableCell>
                            <KeyStatusBadge status={key.status} />
                          </TableCell>{" "}
                          <TableCell>
                            <HSMBadge type={key.metadata.hsmType} />
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {key.rotationEnabled ? (
                              <Badge variant="outline" className="gap-1">
                                {" "}
                                <CheckCircle className="h-3 w-3 text-green-500" /> Auto
                              </Badge>
                            ) : (
                              <Badge variant="secondary">Manual</Badge>
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {key.lastRotatedAt
                              ? format(new Date(key.lastRotatedAt), "MMM d, yyyy")
                              : "Never"}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <div className="flex items-center justify-end gap-1">
                              {" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedKey(key);
                                  setKeyDetailsOpen(true);
                                }}
                                data-testid={`button-view-key-${key.id}`}
                              >
                                {" "}
                                <Eye className="h-4 w-4" />{" "}
                              </Button>{" "}
                              {key.status === "enabled" && (
                                <>
                                  {" "}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                      rotateKeyMutation.mutate({ id: key.id, reason: "manual" })
                                    }
                                    disabled={rotateKeyMutation.isPending}
                                    data-testid={`button-rotate-key-${key.id}`}
                                  >
                                    {" "}
                                    <RotateCw className="h-4 w-4" />{" "}
                                  </Button>{" "}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => disableKeyMutation.mutate(key.id)}
                                    data-testid={`button-disable-key-${key.id}`}
                                  >
                                    {" "}
                                    <Lock className="h-4 w-4" />{" "}
                                  </Button>{" "}
                                </>
                              )}
                              {key.status === "disabled" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => enableKeyMutation.mutate(key.id)}
                                  data-testid={`button-enable-key-${key.id}`}
                                >
                                  {" "}
                                  <Unlock className="h-4 w-4" />{" "}
                                </Button>
                              )}
                              {key.status === "pending_deletion" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => cancelDeleteMutation.mutate(key.id)}
                                  data-testid={`button-recover-key-${key.id}`}
                                >
                                  {" "}
                                  <RefreshCw className="h-4 w-4" />{" "}
                                </Button>
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    )}
                  </TableBody>{" "}
                </Table>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="audit" className="space-y-4 mt-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">KMS Audit Log</CardTitle>{" "}
                <CardDescription>All key management operations</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[500px]">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Timestamp</TableHead> <TableHead>Event</TableHead>{" "}
                        <TableHead>Key</TableHead> <TableHead>Performed By</TableHead>{" "}
                        <TableHead>Status</TableHead> <TableHead>Source IP</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {auditEvents.map((event) => (
                        <TableRow key={event.id} data-testid={`row-audit-${event.id}`}>
                          {" "}
                          <TableCell className="text-xs">
                            {" "}
                            {format(new Date(event.timestamp), "MMM d, yyyy HH:mm:ss")}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant={
                                event.eventType.includes("DENIED") ||
                                event.eventType.includes("EMERGENCY")
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {" "}
                              {event.eventType.replace(/_/g, " ")}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="font-mono text-xs">{event.keyAlias}</TableCell>{" "}
                          <TableCell>{event.performedBy}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant={event.status === "success" ? "outline" : "destructive"}>
                              {" "}
                              {event.status}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-xs text-muted-foreground">
                            {event.sourceIp}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="emergencies" className="space-y-4 mt-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">Emergency Incidents</CardTitle>{" "}
                <CardDescription>
                  Key-related security incidents and escalations
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {emergencies.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {" "}
                    <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                    <p>No emergency incidents recorded</p>{" "}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {" "}
                    {emergencies.map((emergency) => (
                      <Card
                        key={emergency.id}
                        className={emergency.status === "open" ? "border-red-500/30" : ""}
                        data-testid={`card-emergency-${emergency.id}`}
                      >
                        {" "}
                        <CardHeader className="pb-2">
                          {" "}
                          <div className="flex items-center justify-between gap-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <SeverityBadge severity={emergency.severity} />{" "}
                              <Badge
                                variant={emergency.status === "resolved" ? "outline" : "default"}
                              >
                                {" "}
                                {emergency.status}
                              </Badge>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">
                              {" "}
                              {formatDistanceToNow(new Date(emergency.reportedAt), {
                                addSuffix: true,
                              })}
                            </p>{" "}
                          </div>{" "}
                          <CardTitle className="text-base">
                            {" "}
                            {emergency.type
                              .replace(/_/g, " ")
                              .replace(/\b\w/g, (l) => l.toUpperCase())}
                          </CardTitle>{" "}
                          <CardDescription>
                            {" "}
                            Tenant: {emergency.tenantName} | Key: {emergency.keyId}
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          {emergency.actions.length > 0 && (
                            <div className="space-y-2 mb-4">
                              {" "}
                              <p className="text-sm font-medium">Actions Taken:</p>{" "}
                              {emergency.actions.map((action, idx) => (
                                <div key={idx} className="text-sm pl-4 border-l-2">
                                  {" "}
                                  <p>
                                    {action.action} - {action.result}
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground">
                                    {" "}
                                    by {action.performedBy} at{" "}
                                    {format(new Date(action.performedAt), "MMM d, HH:mm")}
                                  </p>{" "}
                                </div>
                              ))}
                            </div>
                          )}
                          {emergency.resolution && (
                            <div className="p-2 bg-muted rounded-md">
                              {" "}
                              <p className="text-sm">
                                <strong>Resolution:</strong> {emergency.resolution}
                              </p>{" "}
                            </div>
                          )}
                          {emergency.status !== "resolved" && (
                            <div className="flex gap-2 mt-4">
                              {" "}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  resolveEmergencyMutation.mutate({
                                    id: emergency.id,
                                    resolution: "Incident investigated and resolved",
                                  })
                                }
                                data-testid={`button-resolve-emergency-${emergency.id}`}
                              >
                                {" "}
                                Resolve
                              </Button>{" "}
                            </div>
                          )}
                        </CardContent>{" "}
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="security" className="space-y-4 mt-4">
            {" "}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500" /> Access Denied Events (24h)
                  </CardTitle>{" "}
                  <CardDescription>Failed authentication attempts to KMS</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {accessDenied.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {" "}
                      <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-50" />{" "}
                      <p>No access denied events in the last 24 hours</p>{" "}
                    </div>
                  ) : (
                    <ScrollArea className="h-[300px]">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        {accessDenied.map((event) => (
                          <div
                            key={event.id}
                            className="p-2 bg-red-500/5 rounded-md border border-red-500/20"
                          >
                            {" "}
                            <div className="flex items-center justify-between gap-2">
                              {" "}
                              <p className="text-sm font-medium">{event.keyAlias}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {format(new Date(event.timestamp), "HH:mm:ss")}
                              </p>{" "}
                            </div>{" "}
                            <p className="text-xs text-muted-foreground mt-1">
                              {" "}
                              Principal: {event.performedBy} | IP: {event.sourceIp}
                            </p>{" "}
                            {event.errorMessage && (
                              <p className="text-xs text-red-500 mt-1">{event.errorMessage}</p>
                            )}
                          </div>
                        ))}
                      </div>{" "}
                    </ScrollArea>
                  )}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base">Key Rotation Status</CardTitle>{" "}
                  <CardDescription>Automatic rotation configuration</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {activeKeys.map((key) => (
                      <div
                        key={key.id}
                        className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/50"
                      >
                        {" "}
                        <div>
                          {" "}
                          <p className="font-medium text-sm">{key.tenantName}</p>{" "}
                          <p className="text-xs text-muted-foreground">
                            {" "}
                            {key.rotationEnabled
                              ? `Next rotation: ${key.nextRotationAt ? format(new Date(key.nextRotationAt), "MMM d, yyyy") : "Scheduled"}`
                              : "Manual rotation only"}
                          </p>{" "}
                        </div>{" "}
                        <Badge variant={key.rotationEnabled ? "default" : "secondary"}>
                          {" "}
                          {key.rotationEnabled ? "Auto" : "Manual"}
                        </Badge>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">Crypto-Shredding Procedures</CardTitle>{" "}
                <CardDescription>
                  Permanent data erasure through key destruction
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Alert>
                  {" "}
                  <Shield className="h-4 w-4" /> <AlertTitle>Enterprise Key Management</AlertTitle>{" "}
                  <AlertDescription>
                    {" "}
                    All tenant CMKs use AES-256 encryption with optional FIPS 140-2 Level 3 HSM
                    backing. Key deletion follows a 30-day grace period before permanent
                    crypto-shredding, ensuring data becomes irretrievable per GDPR Article 17 and
                    CCPA requirements.
                  </AlertDescription>{" "}
                </Alert>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="aws" className="space-y-4 mt-4">
            {" "}
            {awsStatusLoading ? (
              <Card>
                {" "}
                <CardContent className="py-8 text-center">
                  {" "}
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />{" "}
                  <p className="text-muted-foreground">Checking AWS connection status...</p>{" "}
                </CardContent>{" "}
              </Card>
            ) : !awsStatus?.initialized ? (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Cloud className="h-5 w-5" /> AWS Security Integration
                  </CardTitle>{" "}
                  <CardDescription>Connect to AWS KMS and Secrets Manager for</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <Alert>
                    {" "}
                    <KeyRound className="h-4 w-4" /> <AlertTitle>Ready to Connect</AlertTitle>{" "}
                    <AlertDescription>
                      {" "}
                      AWS credentials have been configured. Click below to initialize the connection
                      to AWS KMS and Secrets Manager in the {awsStatus?.kms?.region ||
                        "configured"}{" "}
                      region.
                    </AlertDescription>{" "}
                  </Alert>{" "}
                  <Button
                    onClick={() => initializeAwsMutation.mutate()}
                    disabled={initializeAwsMutation.isPending}
                    data-testid="button-initialize-aws"
                  >
                    {" "}
                    {initializeAwsMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Cloud className="h-4 w-4 mr-2" />
                    )}
                    Initialize AWS Connection
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            ) : (
              <>
                {" "}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {" "}
                  <Card>
                    {" "}
                    <CardHeader className="pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        {" "}
                        <Cloud className="h-4 w-4" /> AWS KMS Status
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <Badge variant={awsStatus.kms.connected ? "default" : "destructive"}>
                        {" "}
                        {awsStatus.kms.connected ? "Connected" : "Disconnected"}
                      </Badge>{" "}
                      <p className="text-xs text-muted-foreground mt-2">
                        {" "}
                        Region: {awsStatus.kms.region}
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card>
                    {" "}
                    <CardHeader className="pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        {" "}
                        <KeyRound className="h-4 w-4" /> KMS Keys
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <p className="text-2xl font-bold" data-testid="text-aws-keys-count">
                        {awsKeys.length}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground">Customer managed keys</p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card>
                    {" "}
                    <CardHeader className="pb-2">
                      {" "}
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        {" "}
                        <Database className="h-4 w-4" /> Secrets Manager
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <Badge
                        variant={awsStatus.secretsManager.connected ? "default" : "destructive"}
                      >
                        {" "}
                        {awsStatus.secretsManager.connected ? "Connected" : "Disconnected"}
                      </Badge>{" "}
                      <p className="text-xs text-muted-foreground mt-2">
                        {" "}
                        {awsSecrets.length} secrets stored
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </div>{" "}
                <Card>
                  {" "}
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle className="text-base">AWS KMS Keys</CardTitle>{" "}
                      <CardDescription>
                        Customer managed keys in your AWS account
                      </CardDescription>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          refetchAwsKeys();
                          refetchAwsStatus();
                        }}
                        data-testid="button-refresh-aws-keys"
                      >
                        {" "}
                        <RefreshCw className="h-4 w-4 mr-1" /> Refresh
                      </Button>{" "}
                      <Dialog open={awsCreateKeyOpen} onOpenChange={setAwsCreateKeyOpen}>
                        {" "}
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-create-aws-key">
                            {" "}
                            <Plus className="h-4 w-4 mr-1" /> Create Key
                          </Button>
                        </DialogTrigger>{" "}
                        <DialogContent>
                          {" "}
                          <DialogHeader>
                            {" "}
                            <DialogTitle>Create AWS KMS Key</DialogTitle>{" "}
                            <DialogDescription>
                              Create a new customer managed key in AWS KMS
                            </DialogDescription>{" "}
                          </DialogHeader>{" "}
                          <div className="space-y-4 py-4">
                            {" "}
                            <div className="space-y-2">
                              {" "}
                              <Label htmlFor="awsKeyAlias">Key Alias</Label>{" "}
                              <Input
                                id="awsKeyAlias"
                                value={newAwsKeyData.alias}
                                onChange={(e) =>
                                  setNewAwsKeyData({ ...newAwsKeyData, alias: e.target.value })
                                }
                                placeholder="e.g., halogate-prod-master"
                                data-testid="input-aws-key-alias"
                              />{" "}
                              <p className="text-xs text-muted-foreground">
                                Will be prefixed with "alias/"
                              </p>{" "}
                            </div>{" "}
                            <div className="space-y-2">
                              {" "}
                              <Label htmlFor="awsKeyDescription">Description</Label>{" "}
                              <Textarea
                                id="awsKeyDescription"
                                value={newAwsKeyData.description}
                                onChange={(e) =>
                                  setNewAwsKeyData({
                                    ...newAwsKeyData,
                                    description: e.target.value,
                                  })
                                }
                                placeholder="Description of the key purpose"
                                data-testid="input-aws-key-description"
                              />{" "}
                            </div>{" "}
                          </div>{" "}
                          <DialogFooter>
                            {" "}
                            <Button variant="outline" onClick={() => setAwsCreateKeyOpen(false)}>
                              Cancel
                            </Button>{" "}
                            <Button
                              onClick={() => createAwsKeyMutation.mutate(newAwsKeyData)}
                              disabled={!newAwsKeyData.alias || createAwsKeyMutation.isPending}
                              data-testid="button-submit-aws-key"
                            >
                              {" "}
                              {createAwsKeyMutation.isPending ? (
                                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                              ) : (
                                <Plus className="h-4 w-4 mr-1" />
                              )}
                              Create Key
                            </Button>{" "}
                          </DialogFooter>{" "}
                        </DialogContent>{" "}
                      </Dialog>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    {awsKeysLoading ? (
                      <div className="flex items-center justify-center py-8">
                        {" "}
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />{" "}
                      </div>
                    ) : awsKeys.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        {" "}
                        <KeyRound className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                        <p>No customer managed keys found</p>{" "}
                        <p className="text-xs mt-1">Create a new key to get started</p>{" "}
                      </div>
                    ) : (
                      <Table>
                        {" "}
                        <TableHeader>
                          {" "}
                          <TableRow>
                            {" "}
                            <TableHead>Alias</TableHead> <TableHead>Key ID</TableHead>{" "}
                            <TableHead>Spec</TableHead> <TableHead>State</TableHead>{" "}
                            <TableHead>Rotation</TableHead> <TableHead>Created</TableHead>{" "}
                            <TableHead>Actions</TableHead>{" "}
                          </TableRow>{" "}
                        </TableHeader>{" "}
                        <TableBody>
                          {" "}
                          {awsKeys.map((key) => (
                            <TableRow key={key.keyId} data-testid={`row-aws-key-${key.keyId}`}>
                              {" "}
                              <TableCell className="font-medium">{key.alias || "-"}</TableCell>{" "}
                              <TableCell className="font-mono text-xs">
                                {key.keyId.substring(0, 12)}...
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge variant="outline">{key.keySpec}</Badge>{" "}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge
                                  variant={key.keyState === "Enabled" ? "default" : "secondary"}
                                >
                                  {" "}
                                  {key.keyState}
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge variant={key.rotationEnabled ? "default" : "secondary"}>
                                  {" "}
                                  {key.rotationEnabled ? "Enabled" : "Disabled"}
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="text-xs text-muted-foreground">
                                {" "}
                                {key.creationDate
                                  ? format(new Date(key.creationDate), "MMM d, yyyy")
                                  : "-"}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <div className="flex items-center gap-1">
                                  {" "}
                                  {!key.rotationEnabled && key.keyState === "Enabled" && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => enableAwsRotationMutation.mutate(key.keyId)}
                                      disabled={enableAwsRotationMutation.isPending}
                                      data-testid={`button-enable-rotation-${key.keyId}`}
                                    >
                                      {" "}
                                      <RotateCw className="h-4 w-4" />{" "}
                                    </Button>
                                  )}
                                </div>{" "}
                              </TableCell>{" "}
                            </TableRow>
                          ))}
                        </TableBody>{" "}
                      </Table>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle className="text-base">AWS Secrets Manager</CardTitle>{" "}
                      <CardDescription>Secure credential storage for API keys</CardDescription>{" "}
                    </div>{" "}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => refetchAwsSecrets()}
                      data-testid="button-refresh-secrets"
                    >
                      {" "}
                      <RefreshCw className="h-4 w-4 mr-1" /> Refresh
                    </Button>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    {awsSecretsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        {" "}
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />{" "}
                      </div>
                    ) : awsSecrets.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        {" "}
                        <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                        <p>No secrets found in Secrets Manager</p>{" "}
                      </div>
                    ) : (
                      <Table>
                        {" "}
                        <TableHeader>
                          {" "}
                          <TableRow>
                            {" "}
                            <TableHead>Name</TableHead> <TableHead>Description</TableHead>{" "}
                            <TableHead>Rotation</TableHead> <TableHead>Last Changed</TableHead>{" "}
                          </TableRow>{" "}
                        </TableHeader>{" "}
                        <TableBody>
                          {" "}
                          {awsSecrets.map((secret) => (
                            <TableRow key={secret.arn} data-testid={`row-secret-${secret.name}`}>
                              {" "}
                              <TableCell className="font-medium">{secret.name}</TableCell>{" "}
                              <TableCell className="text-muted-foreground">
                                {secret.description || "-"}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <Badge variant={secret.rotationEnabled ? "default" : "secondary"}>
                                  {" "}
                                  {secret.rotationEnabled ? "Enabled" : "Disabled"}
                                </Badge>{" "}
                              </TableCell>{" "}
                              <TableCell className="text-xs text-muted-foreground">
                                {" "}
                                {secret.lastChangedDate
                                  ? format(new Date(secret.lastChangedDate), "MMM d, yyyy")
                                  : "-"}
                              </TableCell>{" "}
                            </TableRow>
                          ))}
                        </TableBody>{" "}
                      </Table>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
              </>
            )}
          </TabsContent>{" "}
          <TabsContent value="file-encryption" className="mt-4">
            {" "}
            <FileEncryptionManagement embedded />{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
        <Dialog open={keyDetailsOpen} onOpenChange={setKeyDetailsOpen}>
          {" "}
          <DialogContent className="max-w-2xl" aria-describedby={undefined}>
            {" "}
            {!selectedKey && (
              <VisuallyHidden.Root>
                {" "}
                <DialogTitle>Key Details</DialogTitle>{" "}
              </VisuallyHidden.Root>
            )}
            {selectedKey && (
              <>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Key Details: {selectedKey.tenantName}</DialogTitle>{" "}
                  <DialogDescription>{selectedKey.alias}</DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Key ID</Label>{" "}
                      <p className="font-mono text-xs break-all">{selectedKey.keyId}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Status</Label>{" "}
                      <div className="mt-1">
                        <KeyStatusBadge status={selectedKey.status} />
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Key Type</Label>{" "}
                      <p>
                        {selectedKey.keyType} / {selectedKey.keyUsage}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">HSM Type</Label>{" "}
                      <div className="mt-1">
                        <HSMBadge type={selectedKey.metadata.hsmType} />
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Region</Label>{" "}
                      <p>{selectedKey.metadata.region}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">FIPS Compliant</Label>{" "}
                      <p>{selectedKey.metadata.fipsCompliant ? "Yes" : "No"}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Created</Label>{" "}
                      <p>
                        {format(new Date(selectedKey.createdAt), "MMM d, yyyy")} by{" "}
                        {selectedKey.createdBy}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Last Rotated</Label>{" "}
                      <p>
                        {selectedKey.lastRotatedAt
                          ? format(new Date(selectedKey.lastRotatedAt), "MMM d, yyyy")
                          : "Never"}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">Tags</Label>{" "}
                    <div className="flex flex-wrap gap-1 mt-1">
                      {" "}
                      {Object.entries(selectedKey?.metadata?.tags ?? {}).map(([key, value]) => (
                        <Badge key={key} variant="outline">
                          {key}: {value}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter className="gap-2">
                  {" "}
                  {selectedKey.status === "enabled" && (
                    <>
                      {" "}
                      <Button
                        variant="outline"
                        onClick={() =>
                          rotateKeyMutation.mutate({ id: selectedKey.id, reason: "emergency" })
                        }
                        data-testid="button-emergency-rotate"
                      >
                        {" "}
                        <RotateCw className="h-4 w-4 mr-1" /> Emergency Rotate
                      </Button>{" "}
                      <Button
                        variant="destructive"
                        onClick={() =>
                          scheduleDeleteMutation.mutate({ id: selectedKey.id, gracePeriodDays: 30 })
                        }
                        data-testid="button-schedule-deletion"
                      >
                        {" "}
                        <Trash2 className="h-4 w-4 mr-1" /> Schedule Deletion
                      </Button>{" "}
                    </>
                  )}
                  <Button variant="outline" onClick={() => setKeyDetailsOpen(false)}>
                    Close
                  </Button>{" "}
                </DialogFooter>{" "}
              </>
            )}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
    </ScrollArea>
  );
}
