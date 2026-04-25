import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  FileSearch,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  Server,
  Database,
  Cloud,
  RefreshCw,
  AlertTriangle,
  Activity,
  Folder,
  FileText,
  Shield,
  Loader2,
  Link2,
  Hash,
  Blocks,
  ExternalLink,
  Anchor,
  Calendar,
  Trash2,
  Pencil,
  Play,
} from "lucide-react";
import { format } from "date-fns";

interface EvidenceCollector {
  id: string;
  name: string;
  type: "api" | "database" | "file_system" | "cloud_storage";
  sourceSystem: string;
  frequency: "realtime" | "hourly" | "daily" | "weekly";
  status: "active" | "paused" | "error";
  itemsCollected: number;
  lastRun: string;
  healthScore: number;
}

interface EvidenceItem {
  id: string;
  title: string;
  source: string;
  collectedAt: string;
  verificationStatus: "verified" | "pending" | "failed";
  collectorId: string;
  fileType: string;
  size: string;
}

interface EvidenceStats {
  activeCollectors: number;
  totalEvidenceItems: number;
  verificationRate: number;
}

interface BlockchainAttestation {
  id: number;
  sourceType: string;
  sourceTitle: string;
  contentHash: string;
  network: string;
  status: string;
  explorerUrl: string | null;
  attestedAt: string;
  anchoredAt: string | null;
  txHash: string | null;
}

interface AttestationStats {
  total: number;
  confirmed: number;
  pending: number;
}

interface ControlTestSchedule {
  id: number;
  orgProfileId: string;
  controlTestId: string | null;
  controlName: string;
  frequency: string;
  lastRunAt: string | null;
  nextRunAt: string | null;
  isActive: boolean;
  automationType: string | null;
  testProcedure: string | null;
  assignedTo: string | null;
  notifyBefore: number | null;
  createdAt: string;
  updatedAt: string;
}

const typeIcons = {
  api: Cloud,
  database: Database,
  file_system: Folder,
  cloud_storage: Server,
};

const statusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  paused: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  error: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const frequencyLabels = {
  realtime: "Real-time",
  hourly: "Hourly",
  daily: "Daily",
  weekly: "Weekly",
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const verificationColors = {
  verified: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const verificationIcons = {
  verified: CheckCircle,
  pending: Clock,
  failed: XCircle,
};

const attestationStatusColors: Record<string, string> = {
  confirmed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  anchored: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
};

const sourceTypeLabels: Record<string, string> = {
  evidence_snapshot: "Evidence Snapshot",
  control_test: "Control Test",
  audit_finding: "Audit Finding",
  capa_action: "CAPA Action",
  management_review: "Management Review",
};

export function EvidenceAutomationContent() {
  return <EvidenceAutomationInner showPageChrome={false} />;
}

export default function EvidenceAutomation() {
  return <EvidenceAutomationInner />;
}

function EvidenceAutomationInner({ showPageChrome = true }: { showPageChrome?: boolean }) {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAttestationDialogOpen, setIsAttestationDialogOpen] = useState(false);
  const [newCollector, setNewCollector] = useState({
    name: "",
    type: "api" as const,
    sourceSystem: "",
    frequency: "daily" as const,
  });
  const [newAttestation, setNewAttestation] = useState({
    sourceType: "evidence_snapshot",
    sourceTitle: "",
    content: "",
  });
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ControlTestSchedule | null>(null);
  const [newSchedule, setNewSchedule] = useState({
    controlName: "",
    controlTestId: "",
    frequency: "monthly",
    testProcedure: "",
    isActive: true,
  });

  const {
    data: collectorsData,
    isLoading: isLoadingCollectors,
    isError: isErrorCollectors,
  } = useQuery<{
    collectors: EvidenceCollector[];
    stats: EvidenceStats;
  }>({
    queryKey: ["/api/evidence/collectors"],
  });

  const {
    data: itemsData,
    isLoading: isLoadingItems,
    isError: isErrorItems,
  } = useQuery<{
    items: EvidenceItem[];
  }>({
    queryKey: ["/api/evidence/items"],
  });

  const {
    data: attestationsData,
    isLoading: isLoadingAttestations,
    isError: isErrorAttestations,
  } = useQuery<BlockchainAttestation[]>({
    queryKey: ["/api/blockchain-attestations"],
  });

  const { data: attestationStatsData } = useQuery<AttestationStats>({
    queryKey: ["/api/blockchain-attestations/stats"],
  });

  const {
    data: schedulesData,
    isLoading: isLoadingSchedules,
    isError: isErrorSchedules,
  } = useQuery<ControlTestSchedule[]>({
    queryKey: ["/api/control-test-schedules"],
  });

  const addCollectorMutation = useMutation({
    mutationFn: async (data: typeof newCollector) => {
      const res = await apiRequest("POST", "/api/evidence/collectors", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence/collectors"] });
      setIsAddDialogOpen(false);
      setNewCollector({ name: "", type: "api", sourceSystem: "", frequency: "daily" });
      toast({ title: "Collector added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add collector", variant: "destructive" });
    },
  });

  const createAttestationMutation = useMutation({
    mutationFn: async (data: typeof newAttestation) => {
      const res = await apiRequest("POST", "/api/blockchain-attestations", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations/stats"] });
      setIsAttestationDialogOpen(false);
      setNewAttestation({ sourceType: "evidence_snapshot", sourceTitle: "", content: "" });
      toast({ title: "Attestation created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create attestation", variant: "destructive" });
    },
  });

  const anchorMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/blockchain-attestations/${id}/anchor`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations/stats"] });
      toast({ title: "Attestation anchored on chain" });
    },
    onError: () => {
      toast({ title: "Failed to anchor attestation", variant: "destructive" });
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/phase2/seed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/control-test-schedules"] });
    },
  });

  const createScheduleMutation = useMutation({
    mutationFn: async (data: typeof newSchedule) => {
      const res = await apiRequest("POST", "/api/control-test-schedules", {
        controlName: data.controlName,
        controlTestId: data.controlTestId || null,
        frequency: data.frequency,
        testProcedure: data.testProcedure || null,
        isActive: data.isActive,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-test-schedules"] });
      setIsScheduleDialogOpen(false);
      setNewSchedule({
        controlName: "",
        controlTestId: "",
        frequency: "monthly",
        testProcedure: "",
        isActive: true,
      });
      setEditingSchedule(null);
      toast({ title: "Schedule created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create schedule", variant: "destructive" });
    },
  });

  const updateScheduleMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof newSchedule }) => {
      const res = await apiRequest("PATCH", `/api/control-test-schedules/${id}`, {
        controlName: data.controlName,
        controlTestId: data.controlTestId || null,
        frequency: data.frequency,
        testProcedure: data.testProcedure || null,
        isActive: data.isActive,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-test-schedules"] });
      setIsScheduleDialogOpen(false);
      setNewSchedule({
        controlName: "",
        controlTestId: "",
        frequency: "monthly",
        testProcedure: "",
        isActive: true,
      });
      setEditingSchedule(null);
      toast({ title: "Schedule updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update schedule", variant: "destructive" });
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/control-test-schedules/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-test-schedules"] });
      toast({ title: "Schedule deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete schedule", variant: "destructive" });
    },
  });

  const executeScheduleMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/control-test-schedules/${id}/run`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/control-test-schedules"] });
      toast({ title: "Schedule executed successfully" });
    },
    onError: () => {
      toast({ title: "Failed to execute schedule", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (attestationsData && Array.isArray(attestationsData) && attestationsData.length === 0) {
      seedMutation.mutate();
    }
  }, [attestationsData]);

  useEffect(() => {
    if (schedulesData && Array.isArray(schedulesData) && schedulesData.length === 0) {
      seedMutation.mutate();
    }
  }, [schedulesData]);

  const collectors = collectorsData?.collectors ?? [];
  const stats = collectorsData?.stats ?? {
    activeCollectors: 0,
    totalEvidenceItems: 0,
    verificationRate: 0,
  };
  const items = itemsData?.items ?? [];
  const attestations = Array.isArray(attestationsData) ? attestationsData : [];
  const attestationStats = attestationStatsData ?? { total: 0, confirmed: 0, pending: 0 };
  const schedules = Array.isArray(schedulesData) ? schedulesData : [];
  const totalSchedules = schedules.length;
  const activeSchedules = schedules.filter((s) => s.isActive).length;
  const overdueSchedules = schedules.filter(
    (s) => s.isActive && s.nextRunAt && new Date(s.nextRunAt) < new Date(),
  ).length;

  const handleAddCollector = () => {
    if (!newCollector.name || !newCollector.sourceSystem) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    addCollectorMutation.mutate(newCollector);
  };

  const handleCreateAttestation = () => {
    if (!newAttestation.sourceTitle || !newAttestation.content) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    createAttestationMutation.mutate(newAttestation);
  };

  const handleCreateSchedule = () => {
    if (!newSchedule.controlName) {
      toast({ title: "Please fill in the schedule name", variant: "destructive" });
      return;
    }
    if (editingSchedule) {
      updateScheduleMutation.mutate({ id: editingSchedule.id, data: newSchedule });
    } else {
      createScheduleMutation.mutate(newSchedule);
    }
  };

  const handleEditSchedule = (schedule: ControlTestSchedule) => {
    setEditingSchedule(schedule);
    setNewSchedule({
      controlName: schedule.controlName,
      controlTestId: schedule.controlTestId || "",
      frequency: schedule.frequency,
      testProcedure: schedule.testProcedure || "",
      isActive: schedule.isActive,
    });
    setIsScheduleDialogOpen(true);
  };

  const scheduleStatusColors: Record<string, string> = {
    active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    paused: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
    completed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  };

  const scheduleFrequencyLabels: Record<string, string> = {
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    quarterly: "Quarterly",
    annually: "Annually",
  };

  const truncateHash = (hash: string) => {
    if (!hash || hash.length <= 16) return hash;
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  const certConfig = getCertificationConfig("evidence-automation");

  return (
    <div className="space-y-6">
      {" "}
      {showPageChrome && (
        <div data-testid="header-evidence-automation">
          {" "}
          <h1
            className="text-2xl font-semibold flex items-center gap-2"
            data-testid="title-evidence-automation"
          >
            {" "}
            <FileSearch className="h-8 w-8 text-primary" /> Automated Evidence Collection
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-evidence-automation">
            Continuous compliance evidence gathering from connected
          </p>{" "}
        </div>
      )}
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
                ? schedules.length > 0
                : i === 1
                  ? schedules.some((s) => s.lastRunAt != null)
                  : i === 2
                    ? stats.verificationRate > 0
                    : i === 3
                      ? overdueSchedules >= 0
                      : attestations.length > 0,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={schedules.length + attestations.length}
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {" "}
        <Card data-testid="stat-active-collectors">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Collectors</p>{" "}
                <p className="text-3xl font-bold">{stats.activeCollectors}</p>{" "}
              </div>{" "}
              <Activity className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-items">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Evidence Items</p>{" "}
                <p className="text-3xl font-bold">
                  {stats.totalEvidenceItems.toLocaleString()}
                </p>{" "}
              </div>{" "}
              <FileText className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-verification-rate">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Verification Rate</p>{" "}
                <p className="text-3xl font-bold">{stats.verificationRate}%</p>{" "}
              </div>{" "}
              <Shield className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
            <Progress value={stats.verificationRate} className="h-2 mt-3" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-attestations">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Attestations</p>{" "}
                <p className="text-3xl font-bold">{attestationStats.total}</p>{" "}
              </div>{" "}
              <Blocks className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-confirmed-attestations">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Confirmed</p>{" "}
                <p className="text-3xl font-bold">{attestationStats.confirmed}</p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending-attestations">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Pending</p>{" "}
                <p className="text-3xl font-bold">{attestationStats.pending}</p>{" "}
              </div>{" "}
              <Clock className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Server className="h-5 w-5" /> Evidence Collectors
              </CardTitle>{" "}
              <CardDescription>
                Automated data collection from source systems — continuously gather compliance
                evidence so you're always audit-ready
              </CardDescription>{" "}
            </div>{" "}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-add-collector">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Add Collector
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Add Evidence Collector</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Configure a new automated evidence collection source
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="collector-name">Collector Name</Label>{" "}
                    <Input
                      id="collector-name"
                      value={newCollector.name}
                      onChange={(e) => setNewCollector({ ...newCollector, name: e.target.value })}
                      placeholder="e.g., AWS CloudTrail Logs"
                      data-testid="input-collector-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="collector-type">Type</Label>{" "}
                    <Select
                      value={newCollector.type}
                      onValueChange={(value: typeof newCollector.type) =>
                        setNewCollector({ ...newCollector, type: value })
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-collector-type">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="api">API</SelectItem>{" "}
                        <SelectItem value="database">Database</SelectItem>{" "}
                        <SelectItem value="file_system">File System</SelectItem>{" "}
                        <SelectItem value="cloud_storage">Cloud Storage</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="source-system">Source System</Label>{" "}
                    <Input
                      id="source-system"
                      value={newCollector.sourceSystem}
                      onChange={(e) =>
                        setNewCollector({ ...newCollector, sourceSystem: e.target.value })
                      }
                      placeholder="e.g., AWS, Salesforce, PostgreSQL"
                      data-testid="input-source-system"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="frequency">Collection Frequency</Label>{" "}
                    <Select
                      value={newCollector.frequency}
                      onValueChange={(value: typeof newCollector.frequency) =>
                        setNewCollector({ ...newCollector, frequency: value })
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-frequency">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="realtime">Real-time</SelectItem>{" "}
                        <SelectItem value="hourly">Hourly</SelectItem>{" "}
                        <SelectItem value="daily">Daily</SelectItem>{" "}
                        <SelectItem value="weekly">Weekly</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={handleAddCollector}
                    disabled={addCollectorMutation.isPending}
                    data-testid="button-submit-collector"
                  >
                    {" "}
                    {addCollectorMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Add Collector
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoadingCollectors ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          ) : collectors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Server className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No collectors configured</p>{" "}
              <p className="text-xs mt-1">Add your first evidence collector to get started</p>{" "}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {collectors.map((collector) => {
                const TypeIcon = typeIcons[collector.type];
                return (
                  <div
                    key={collector.id}
                    className="p-4 rounded-md border"
                    data-testid={`collector-${collector.id}`}
                  >
                    {" "}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <div className="p-2 rounded-md bg-muted">
                          {" "}
                          <TypeIcon className="h-5 w-5" />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <p className="font-medium">{collector.name}</p>{" "}
                          <p className="text-xs text-muted-foreground">
                            {collector.sourceSystem}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <Badge className={statusColors[collector.status]} variant="outline">
                        {" "}
                        {formatStatus(collector.status)}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Frequency</span>{" "}
                        <span>{frequencyLabels[collector.frequency]}</span>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Items Collected</span>{" "}
                        <span className="font-medium">
                          {collector.itemsCollected.toLocaleString()}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Health Score</span>{" "}
                        <span className="font-medium">{collector.healthScore}%</span>{" "}
                      </div>{" "}
                      <Progress value={collector.healthScore} className="h-2" />{" "}
                      <p className="text-xs text-muted-foreground mt-2">
                        {" "}
                        Last run: {format(new Date(collector.lastRun), "MMM d, h:mm a")}
                      </p>{" "}
                    </div>{" "}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <FileText className="h-5 w-5" /> Evidence Items
          </CardTitle>{" "}
          <CardDescription>
            Recently collected compliance evidence — verify that automated collectors are gathering
            the right data at the right intervals
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoadingItems ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <FileText className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No evidence items yet</p>{" "}
              <p className="text-xs mt-1">Configure collectors to start gathering evidence</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Title</TableHead> <TableHead>Source</TableHead>{" "}
                  <TableHead>Collected</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>Size</TableHead> <TableHead>Status</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {items.map((item) => {
                  const StatusIcon = verificationIcons[item.verificationStatus];
                  return (
                    <TableRow key={item.id} data-testid={`evidence-item-${item.id}`}>
                      {" "}
                      <TableCell className="font-medium">{item.title}</TableCell>{" "}
                      <TableCell>{item.source}</TableCell>{" "}
                      <TableCell>{format(new Date(item.collectedAt), "MMM d, h:mm a")}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="secondary">{item.fileType}</Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>{item.size}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          className={verificationColors[item.verificationStatus]}
                          variant="outline"
                        >
                          {" "}
                          <StatusIcon className="h-3 w-3 mr-1" /> {item.verificationStatus}
                        </Badge>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  );
                })}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" data-testid="schedule-stats">
        {" "}
        <Card data-testid="stat-total-schedules">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Schedules</p>{" "}
                <p className="text-3xl font-bold">{totalSchedules}</p>{" "}
              </div>{" "}
              <Calendar className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-active-schedules">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Schedules</p>{" "}
                <p className="text-3xl font-bold">{activeSchedules}</p>{" "}
              </div>{" "}
              <Activity className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-overdue-schedules">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Overdue</p>{" "}
                <p className="text-3xl font-bold">{overdueSchedules}</p>{" "}
              </div>{" "}
              <AlertTriangle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-evidence-collection-schedules">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Calendar className="h-5 w-5" /> Evidence Collection Schedules
              </CardTitle>{" "}
              <CardDescription>
                Manage automated evidence collection schedules — set collection frequency and ensure
                continuous compliance monitoring
              </CardDescription>{" "}
            </div>{" "}
            <Dialog
              open={isScheduleDialogOpen}
              onOpenChange={(open) => {
                setIsScheduleDialogOpen(open);
                if (!open) {
                  setEditingSchedule(null);
                  setNewSchedule({
                    controlName: "",
                    controlTestId: "",
                    frequency: "monthly",
                    testProcedure: "",
                    isActive: true,
                  });
                }
              }}
            >
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-create-schedule">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Create Schedule
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>
                    {editingSchedule ? "Edit Schedule" : "Create Schedule"}
                  </DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    {editingSchedule
                      ? "Update the evidence collection schedule"
                      : "Configure a new evidence collection schedule"}
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="schedule-name">Schedule Name</Label>{" "}
                    <Input
                      id="schedule-name"
                      value={newSchedule.controlName}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, controlName: e.target.value })
                      }
                      placeholder="e.g., Access Control Review"
                      data-testid="input-schedule-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="control-reference">Control Reference</Label>{" "}
                    <Input
                      id="control-reference"
                      value={newSchedule.controlTestId}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, controlTestId: e.target.value })
                      }
                      placeholder="e.g., A.9.2.1"
                      data-testid="input-control-reference"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="schedule-frequency">Frequency</Label>{" "}
                    <Select
                      value={newSchedule.frequency}
                      onValueChange={(value) =>
                        setNewSchedule({ ...newSchedule, frequency: value })
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-schedule-frequency">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="daily">Daily</SelectItem>{" "}
                        <SelectItem value="weekly">Weekly</SelectItem>{" "}
                        <SelectItem value="monthly">Monthly</SelectItem>{" "}
                        <SelectItem value="quarterly">Quarterly</SelectItem>{" "}
                        <SelectItem value="annually">Annually</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="test-procedure">Test Procedure</Label>{" "}
                    <Textarea
                      id="test-procedure"
                      value={newSchedule.testProcedure}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, testProcedure: e.target.value })
                      }
                      placeholder="Describe the test procedure..."
                      rows={3}
                      data-testid="textarea-test-procedure"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="schedule-status">Status</Label>{" "}
                    <Select
                      value={newSchedule.isActive ? "active" : "paused"}
                      onValueChange={(value) =>
                        setNewSchedule({ ...newSchedule, isActive: value === "active" })
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-schedule-status">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="active">Active</SelectItem>{" "}
                        <SelectItem value="paused">Paused</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsScheduleDialogOpen(false);
                      setEditingSchedule(null);
                      setNewSchedule({
                        controlName: "",
                        controlTestId: "",
                        frequency: "monthly",
                        testProcedure: "",
                        isActive: true,
                      });
                    }}
                  >
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={handleCreateSchedule}
                    disabled={createScheduleMutation.isPending || updateScheduleMutation.isPending}
                    data-testid="button-submit-schedule"
                  >
                    {" "}
                    {(createScheduleMutation.isPending || updateScheduleMutation.isPending) && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    {editingSchedule ? "Update Schedule" : "Create Schedule"}
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoadingSchedules ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : schedules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Calendar className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No schedules configured</p>{" "}
              <p className="text-xs mt-1">Create your first evidence collection schedule</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Schedule Name</TableHead> <TableHead>Control Reference</TableHead>{" "}
                  <TableHead>Frequency</TableHead> <TableHead>Last Executed</TableHead>{" "}
                  <TableHead>Next Due</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {schedules.map((schedule) => {
                  const scheduleStatus = schedule.isActive ? "active" : "paused";
                  const isOverdue =
                    schedule.isActive &&
                    schedule.nextRunAt &&
                    new Date(schedule.nextRunAt) < new Date();
                  return (
                    <TableRow key={schedule.id} data-testid={`schedule-row-${schedule.id}`}>
                      {" "}
                      <TableCell
                        className="font-medium"
                        data-testid={`text-schedule-name-${schedule.id}`}
                      >
                        {" "}
                        {schedule.controlName}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-control-ref-${schedule.id}`}>
                        {" "}
                        {schedule.controlTestId || "-"}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-frequency-${schedule.id}`}>
                        {" "}
                        <Badge variant="secondary">
                          {" "}
                          {scheduleFrequencyLabels[schedule.frequency] ||
                            formatStatus(schedule.frequency)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-last-executed-${schedule.id}`}>
                        {" "}
                        {schedule.lastRunAt
                          ? format(new Date(schedule.lastRunAt), "MMM d, h:mm a")
                          : "-"}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-next-due-${schedule.id}`}>
                        {" "}
                        {schedule.nextRunAt ? (
                          <span
                            className={
                              isOverdue ? "text-red-600 dark:text-red-400 font-medium" : ""
                            }
                          >
                            {" "}
                            {format(new Date(schedule.nextRunAt), "MMM d, yyyy")}
                            {isOverdue && <AlertTriangle className="h-3 w-3 inline ml-1" />}
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-status-${schedule.id}`}>
                        {" "}
                        <Badge
                          className={
                            scheduleStatusColors[scheduleStatus] || scheduleStatusColors.active
                          }
                          variant="outline"
                        >
                          {" "}
                          {formatStatus(scheduleStatus)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => executeScheduleMutation.mutate(schedule.id)}
                            disabled={executeScheduleMutation.isPending}
                            data-testid={`button-execute-schedule-${schedule.id}`}
                          >
                            {" "}
                            {executeScheduleMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>{" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEditSchedule(schedule)}
                            data-testid={`button-edit-schedule-${schedule.id}`}
                          >
                            {" "}
                            <Pencil className="h-4 w-4" />{" "}
                          </Button>{" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteScheduleMutation.mutate(schedule.id)}
                            disabled={deleteScheduleMutation.isPending}
                            data-testid={`button-delete-schedule-${schedule.id}`}
                          >
                            {" "}
                            <Trash2 className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  );
                })}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Blocks className="h-5 w-5" /> Blockchain Attestations
              </CardTitle>{" "}
              <CardDescription>
                Immutable on-chain records of compliance evidence — blockchain-anchored proof that
                evidence existed at a specific point in time
              </CardDescription>{" "}
            </div>{" "}
            <Dialog open={isAttestationDialogOpen} onOpenChange={setIsAttestationDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-create-attestation">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Create Attestation
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Create Blockchain Attestation</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Create a new attestation record to anchor on the blockchain
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="attestation-source-type">Source Type</Label>{" "}
                    <Select
                      value={newAttestation.sourceType}
                      onValueChange={(value) =>
                        setNewAttestation({ ...newAttestation, sourceType: value })
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-attestation-source-type">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="evidence_snapshot">Evidence Snapshot</SelectItem>{" "}
                        <SelectItem value="control_test">Control Test</SelectItem>{" "}
                        <SelectItem value="audit_finding">Audit Finding</SelectItem>{" "}
                        <SelectItem value="capa_action">CAPA Action</SelectItem>{" "}
                        <SelectItem value="management_review">Management Review</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="attestation-source-title">Source Title</Label>{" "}
                    <Input
                      id="attestation-source-title"
                      value={newAttestation.sourceTitle}
                      onChange={(e) =>
                        setNewAttestation({ ...newAttestation, sourceTitle: e.target.value })
                      }
                      placeholder="e.g., SOC 2 Access Control Evidence"
                      data-testid="input-attestation-source-title"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="attestation-content">Content to Hash</Label>{" "}
                    <Textarea
                      id="attestation-content"
                      value={newAttestation.content}
                      onChange={(e) =>
                        setNewAttestation({ ...newAttestation, content: e.target.value })
                      }
                      placeholder="Enter the content to be hashed"
                      rows={4}
                      data-testid="textarea-attestation-content"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button variant="outline" onClick={() => setIsAttestationDialogOpen(false)}>
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={handleCreateAttestation}
                    disabled={createAttestationMutation.isPending}
                    data-testid="button-submit-attestation"
                  >
                    {" "}
                    {createAttestationMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Create Attestation
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoadingAttestations ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : attestations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Blocks className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No attestations yet</p>{" "}
              <p className="text-xs mt-1">
                Create your first blockchain attestation to get started
              </p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Source Type</TableHead> <TableHead>Title</TableHead>{" "}
                  <TableHead>Content Hash</TableHead> <TableHead>Network</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Explorer</TableHead>{" "}
                  <TableHead>Attested At</TableHead> <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {attestations.map((attestation) => (
                  <TableRow key={attestation.id} data-testid={`attestation-${attestation.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <Badge variant="secondary">
                        {" "}
                        {sourceTypeLabels[attestation.sourceType] ||
                          formatStatus(attestation.sourceType)}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="font-medium">{attestation.sourceTitle}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <code className="text-xs bg-muted px-2 py-1 rounded-md flex items-center gap-1 w-fit">
                        {" "}
                        <Hash className="h-3 w-3" /> {truncateHash(attestation.contentHash)}
                      </code>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="outline">
                        {" "}
                        <Link2 className="h-3 w-3 mr-1" /> {attestation.network}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={
                          attestationStatusColors[attestation.status] ||
                          attestationStatusColors.pending
                        }
                        variant="outline"
                      >
                        {" "}
                        {formatStatus(attestation.status)}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {attestation.explorerUrl ? (
                        <a
                          href={attestation.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                          data-testid={`link-explorer-${attestation.id}`}
                        >
                          {" "}
                          <ExternalLink className="h-3 w-3" /> View
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {attestation.attestedAt
                        ? format(new Date(attestation.attestedAt), "MMM d, h:mm a")
                        : "-"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {attestation.status === "pending" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => anchorMutation.mutate(attestation.id)}
                          disabled={anchorMutation.isPending}
                          data-testid={`button-anchor-${attestation.id}`}
                        >
                          {" "}
                          {anchorMutation.isPending ? (
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          ) : (
                            <Anchor className="h-3 w-3 mr-1" />
                          )}
                          Anchor on Chain
                        </Button>
                      )}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
