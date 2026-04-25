import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Key,
  Shield,
  RotateCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  FileText,
  Activity,
  Loader2,
  KeyRound,
  AlertCircle,
  XCircle,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface RotationStats {
  totalRotations: number;
  successfulRotations: number;
  failedRotations: number;
  lastRotation: string | null;
  nextScheduled: string | null;
  currentKeyVersion: number;
  filesInCurrentVersion: number;
}

interface RotationHistory {
  id: string;
  keyVersion: number;
  rotationStatus: "pending" | "in_progress" | "completed" | "failed" | "rolled_back";
  totalFiles: number;
  filesRotated: number;
  filesFailed: number;
  startedAt: string;
  completedAt: string | null;
  failedAt: string | null;
  initiatedBy: string;
  rotationType: "manual" | "scheduled" | "emergency";
  verificationPassed: boolean | null;
}

interface RotationProgress {
  rotationId: string;
  status: "pending" | "in_progress" | "completed" | "failed" | "rolled_back";
  totalFiles: number;
  filesRotated: number;
  filesFailed: number;
  progress: number;
  startedAt: string;
  currentBatch?: number;
  errorLog: Array<{
    fileId: string;
    fileName: string;
    error: string;
    timestamp: string;
  }>;
}

interface SchedulerStatus {
  enabled: boolean;
  autoApprove: boolean;
  schedule: string;
  nextScheduled: string;
  running: {
    rotationTask: boolean;
    statusCheckTask: boolean;
  };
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
        <div className="text-2xl font-bold">{value}</div>{" "}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>{" "}
    </Card>
  );
}

function StatusBadge({ status }: { status: RotationHistory["rotationStatus"] }) {
  const variants: Record<
    RotationHistory["rotationStatus"],
    {
      variant: "default" | "secondary" | "outline" | "destructive";
      label: string;
      icon: React.ElementType;
    }
  > = {
    pending: { variant: "secondary", label: "Pending", icon: Clock },
    in_progress: { variant: "default", label: "In Progress", icon: Activity },
    completed: { variant: "outline", label: "Completed", icon: CheckCircle },
    failed: { variant: "destructive", label: "Failed", icon: XCircle },
    rolled_back: { variant: "destructive", label: "Rolled Back", icon: AlertTriangle },
  };
  const { variant, label, icon: Icon } = variants[status];
  return (
    <Badge variant={variant} className="gap-1">
      {" "}
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  );
}

interface FileEncryptionManagementProps {
  embedded?: boolean;
}

export default function FileEncryptionManagement({
  embedded = false,
}: FileEncryptionManagementProps) {
  const { toast } = useToast();
  const [rotateDialogOpen, setRotateDialogOpen] = useState(false);
  const [selectedRotation, setSelectedRotation] = useState<RotationHistory | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [activeRotationId, setActiveRotationId] = useState<string | null>(null);

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery<RotationStats>({
    queryKey: ["/api/admin/file-encryption/rotate/stats"],
    select: (data: any) => data?.data ?? data,
  });

  const {
    data: history = [],
    isLoading: historyLoading,
    isError: historyError,
    refetch: refetchHistory,
  } = useQuery<RotationHistory[]>({
    queryKey: ["/api/admin/file-encryption/rotate/history"],
    select: (data: any) => (Array.isArray(data) ? data : (data?.data ?? [])),
  });

  const { data: schedulerStatus } = useQuery<SchedulerStatus>({
    queryKey: ["/api/admin/file-encryption/scheduler/status"],
    refetchInterval: 30000,
    select: (data: any) => data?.data ?? data,
  });

  const { data: activeProgress, refetch: refetchProgress } = useQuery<RotationProgress | null>({
    queryKey: ["/api/admin/file-encryption/rotate/status", activeRotationId],
    enabled: !!activeRotationId,
    refetchInterval: activeRotationId ? 5000 : false,
    select: (data: any) => data?.data ?? data,
  });

  // Auto-refresh history when there's an active rotation
  useEffect(() => {
    if (activeProgress && activeProgress.status === "in_progress") {
      const interval = setInterval(() => {
        refetchHistory();
        refetchProgress();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [activeProgress, refetchHistory, refetchProgress]);

  const initiateRotationMutation = useMutation({
    mutationFn: async (data: { rotationType: "manual" | "emergency" }) => {
      return apiRequest("POST", "/api/admin/file-encryption/rotate/initiate", data);
    },
    onSuccess: (response) => {
      const rotationId = response.data.rotationId;
      setActiveRotationId(rotationId);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/file-encryption/rotate/history"] });
      toast({ title: "Rotation Initiated", description: `Starting rotation${rotationId}` });

      // Immediately execute the rotation
      executeRotationMutation.mutate(rotationId);
    },
    onError: (error: Error) => {
      toast({ title: "Initiation Failed", description: error.message, variant: "destructive" });
    },
  });

  const executeRotationMutation = useMutation({
    mutationFn: async (rotationId: string) => {
      return apiRequest("POST", `/api/admin/file-encryption/rotate/${rotationId}/execute`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/file-encryption/rotate/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/file-encryption/rotate/history"] });
      toast({ title: "Rotation Executing", description: "Key rotation is now in progress..." });
    },
    onError: (error: Error) => {
      toast({ title: "Execution Failed", description: error.message, variant: "destructive" });
      setActiveRotationId(null);
    },
  });

  const rollbackRotationMutation = useMutation({
    mutationFn: async (rotationId: string) => {
      return apiRequest("POST", `/api/admin/file-encryption/rotate/${rotationId}/rollback`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/file-encryption/rotate/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/file-encryption/rotate/history"] });
      toast({
        title: "Rollback Complete",
        description: "Key rotation has been rolled back successfully.",
      });
      setActiveRotationId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Rollback Failed", description: error.message, variant: "destructive" });
    },
  });

  const successRate =
    stats && stats.totalRotations > 0
      ? Math.round((stats.successfulRotations / stats.totalRotations) * 100)
      : 100;

  const inProgressRotation = history.find((r) => r.rotationStatus === "in_progress");

  // Set active rotation if there's one in progress
  useEffect(() => {
    if (inProgressRotation && !activeRotationId) {
      setActiveRotationId(inProgressRotation.id);
    }
  }, [inProgressRotation, activeRotationId]);

  const content = (
    <div className={embedded ? "space-y-6" : "space-y-6"}>
      {" "}
      {!embedded && (
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold tracking-tight">
              File Encryption Key Rotation
            </h1>{" "}
            <p className="text-muted-foreground">
              Automated encryption key management for compliance
            </p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            {schedulerStatus && (
              <Badge variant={schedulerStatus.enabled ? "default" : "secondary"} className="gap-1">
                {" "}
                <Activity className="h-3 w-3" /> Scheduler{" "}
                {schedulerStatus.enabled ? "Active" : "Disabled"}
              </Badge>
            )}
            <Dialog open={rotateDialogOpen} onOpenChange={setRotateDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button disabled={!!inProgressRotation}>
                  {" "}
                  <RotateCw className="h-4 w-4 mr-1" /> Rotate Keys Now
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Initiate Key Rotation</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Start a manual encryption key rotation for all files at rest
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <Alert>
                    {" "}
                    <AlertCircle className="h-4 w-4" />{" "}
                    <AlertTitle>Important Information</AlertTitle>{" "}
                    <AlertDescription>
                      {" "}
                      <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                        {" "}
                        <li>
                          All {stats?.filesInCurrentVersion || 0} files will be re-encrypted with a
                          new key
                        </li>{" "}
                        <li>Files remain accessible during rotation (zero downtime)</li>{" "}
                        <li>Full backup is created before starting</li>{" "}
                        <li>Rotation can be resumed if interrupted</li>{" "}
                        <li>
                          Estimated duration:{" "}
                          {stats ? Math.ceil((stats.filesInCurrentVersion * 0.02) / 60) : 0} minutes
                        </li>{" "}
                      </ul>{" "}
                    </AlertDescription>{" "}
                  </Alert>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button variant="outline" onClick={() => setRotateDialogOpen(false)}>
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={() => {
                      initiateRotationMutation.mutate({ rotationType: "manual" });
                      setRotateDialogOpen(false);
                    }}
                    disabled={initiateRotationMutation.isPending}
                  >
                    {" "}
                    {initiateRotationMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <RotateCw className="h-4 w-4 mr-1" />
                    )}
                    Start Rotation
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
        </div>
      )}
      {embedded && (
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            {schedulerStatus && (
              <Badge variant={schedulerStatus.enabled ? "default" : "secondary"} className="gap-1">
                {" "}
                <Activity className="h-3 w-3" /> Scheduler{" "}
                {schedulerStatus.enabled ? "Active" : "Disabled"}
              </Badge>
            )}
          </div>{" "}
          <Dialog open={rotateDialogOpen} onOpenChange={setRotateDialogOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button disabled={!!inProgressRotation}>
                {" "}
                <RotateCw className="h-4 w-4 mr-1" /> Rotate Keys Now
              </Button>
            </DialogTrigger>{" "}
            <DialogContent>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Initiate Key Rotation</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Start a manual encryption key rotation for all files at rest
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="space-y-4 py-4">
                {" "}
                <Alert>
                  {" "}
                  <AlertCircle className="h-4 w-4" /> <AlertTitle>Important Information</AlertTitle>{" "}
                  <AlertDescription>
                    {" "}
                    <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                      {" "}
                      <li>
                        All {stats?.filesInCurrentVersion || 0} files will be re-encrypted with a
                        new key
                      </li>{" "}
                      <li>Files remain accessible during rotation (zero downtime)</li>{" "}
                      <li>Full backup is created before starting</li>{" "}
                      <li>Rotation can be resumed if interrupted</li>{" "}
                      <li>
                        Estimated duration:{" "}
                        {stats ? Math.ceil((stats.filesInCurrentVersion * 0.02) / 60) : 0} minutes
                      </li>{" "}
                    </ul>{" "}
                  </AlertDescription>{" "}
                </Alert>{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button variant="outline" onClick={() => setRotateDialogOpen(false)}>
                  Cancel
                </Button>{" "}
                <Button
                  onClick={() => {
                    initiateRotationMutation.mutate({ rotationType: "manual" });
                    setRotateDialogOpen(false);
                  }}
                  disabled={initiateRotationMutation.isPending}
                >
                  {" "}
                  {initiateRotationMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <RotateCw className="h-4 w-4 mr-1" />
                  )}
                  Start Rotation
                </Button>{" "}
              </DialogFooter>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>
      )}
      {inProgressRotation && activeProgress && (
        <Alert>
          {" "}
          <Activity className="h-4 w-4 animate-pulse" />{" "}
          <AlertTitle>Rotation In Progress</AlertTitle>{" "}
          <AlertDescription>
            {" "}
            <div className="space-y-2 mt-2">
              {" "}
              <p className="text-sm">
                {" "}
                Rotating {activeProgress.totalFiles} files to key version{" "}
                {stats?.currentKeyVersion! + 1}...
              </p>{" "}
              <Progress value={activeProgress.progress} className="h-2" />{" "}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                {" "}
                <span>
                  {activeProgress.filesRotated} of {activeProgress.totalFiles} files rotated
                </span>{" "}
                <span>{activeProgress.progress}% complete</span>{" "}
              </div>{" "}
              {activeProgress.filesFailed > 0 && (
                <p className="text-xs text-yellow-500">
                  {" "}
                  {activeProgress.filesFailed} file(s) failed - rotation will continue
                </p>
              )}
            </div>{" "}
          </AlertDescription>{" "}
        </Alert>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <StatCard
          title="Total Files"
          value={stats?.filesInCurrentVersion || 0}
          icon={FileText}
          description="Encrypted files in current version"
        />{" "}
        <StatCard
          title="Current Key Version"
          value={`v${stats?.currentKeyVersion || 1}`}
          icon={Key}
          description="Active encryption key version"
          variant="default"
        />{" "}
        <StatCard
          title="Last Rotated"
          value={
            stats?.lastRotation
              ? formatDistanceToNow(new Date(stats.lastRotation), { addSuffix: true })
              : "Never"
          }
          icon={Clock}
          description={
            stats?.lastRotation
              ? format(new Date(stats.lastRotation), "MMM d, yyyy")
              : "No rotations yet"
          }
        />{" "}
        <StatCard
          title="Next Scheduled"
          value={
            schedulerStatus?.nextScheduled
              ? formatDistanceToNow(new Date(schedulerStatus.nextScheduled), { addSuffix: true })
              : "Not scheduled"
          }
          icon={Calendar}
          description={
            schedulerStatus?.nextScheduled
              ? format(new Date(schedulerStatus.nextScheduled), "MMM d, yyyy 'at' HH:mm")
              : "Configure schedule"
          }
          variant={schedulerStatus?.enabled ? "default" : "warning"}
        />{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <StatCard
          title="Total Rotations"
          value={stats?.totalRotations || 0}
          icon={RotateCw}
          description="All-time key rotations"
        />{" "}
        <StatCard
          title="Successful Rotations"
          value={stats?.successfulRotations || 0}
          icon={CheckCircle}
          description="Completed successfully"
          variant="success"
        />{" "}
        <StatCard
          title="Failed Rotations"
          value={stats?.failedRotations || 0}
          icon={XCircle}
          description="Require investigation"
          variant={stats?.failedRotations ? "danger" : "default"}
        />{" "}
        <StatCard
          title="Success Rate"
          value={`${successRate}%`}
          icon={TrendingUp}
          description="Last 30 days"
          variant={successRate >= 95 ? "success" : "warning"}
        />{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="text-base">Rotation History</CardTitle>{" "}
              <CardDescription>Complete audit trail of all key rotation</CardDescription>{" "}
            </div>{" "}
            <Button variant="outline" size="sm" onClick={() => refetchHistory()}>
              {" "}
              <RefreshCw className="h-4 w-4 mr-1" /> Refresh
            </Button>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {historyLoading ? (
            <div className="flex items-center justify-center py-8">
              {" "}
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />{" "}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No key rotations recorded yet</p>{" "}
              <p className="text-xs mt-1">
                Click "Rotate Keys Now" to perform your first rotation
              </p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Started</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>Key Version</TableHead> <TableHead>Files</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Duration</TableHead>{" "}
                  <TableHead>Verification</TableHead> <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {history.map((rotation) => {
                  const duration = rotation.completedAt
                    ? Math.round(
                        (new Date(rotation.completedAt).getTime() -
                          new Date(rotation.startedAt).getTime()) /
                          1000 /
                          60,
                      )
                    : null;

                  return (
                    <TableRow key={rotation.id}>
                      {" "}
                      <TableCell className="text-xs">
                        {" "}
                        {format(new Date(rotation.startedAt), "MMM d, yyyy HH:mm")}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant={
                            rotation.rotationType === "emergency" ? "destructive" : "secondary"
                          }
                        >
                          {" "}
                          {rotation.rotationType}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="font-mono">v{rotation.keyVersion}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="text-sm">
                          {" "}
                          <span className="text-green-600">{rotation.filesRotated}</span>{" "}
                          {rotation.filesFailed > 0 && (
                            <span className="text-red-600"> / {rotation.filesFailed} failed</span>
                          )}
                          <span className="text-muted-foreground">
                            {" "}
                            of {rotation.totalFiles}
                          </span>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <StatusBadge status={rotation.rotationStatus} />{" "}
                      </TableCell>{" "}
                      <TableCell className="text-xs text-muted-foreground">
                        {" "}
                        {duration
                          ? `${duration} min`
                          : rotation.rotationStatus === "in_progress"
                            ? "Running..."
                            : "-"}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {rotation.verificationPassed === true && (
                          <Badge variant="outline" className="gap-1">
                            {" "}
                            <CheckCircle className="h-3 w-3 text-green-500" /> Passed
                          </Badge>
                        )}
                        {rotation.verificationPassed === false && (
                          <Badge variant="destructive" className="gap-1">
                            {" "}
                            <XCircle className="h-3 w-3" /> Failed
                          </Badge>
                        )}
                        {rotation.verificationPassed === null && (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedRotation(rotation);
                              setDetailsDialogOpen(true);
                            }}
                          >
                            {" "}
                            <FileText className="h-4 w-4" />{" "}
                          </Button>{" "}
                          {rotation.rotationStatus === "failed" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => rollbackRotationMutation.mutate(rotation.id)}
                              disabled={rollbackRotationMutation.isPending}
                            >
                              {" "}
                              <AlertTriangle className="h-4 w-4" />{" "}
                            </Button>
                          )}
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
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          {selectedRotation && (
            <>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>
                  Rotation Details: {selectedRotation.id.substring(0, 8)}
                </DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Key version upgrade: v{selectedRotation.keyVersion - 1} → v
                  {selectedRotation.keyVersion}
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="space-y-4 py-4">
                {" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Status</p>{" "}
                    <StatusBadge status={selectedRotation.rotationStatus} />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Type</p>{" "}
                    <Badge
                      variant={
                        selectedRotation.rotationType === "emergency" ? "destructive" : "secondary"
                      }
                    >
                      {" "}
                      {selectedRotation.rotationType}
                    </Badge>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Started At</p>{" "}
                    <p className="text-sm">
                      {format(new Date(selectedRotation.startedAt), "MMM d, yyyy HH:mm:ss")}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Completed At</p>{" "}
                    <p className="text-sm">
                      {" "}
                      {selectedRotation.completedAt
                        ? format(new Date(selectedRotation.completedAt), "MMM d, yyyy HH:mm:ss")
                        : "In progress"}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Total Files</p>{" "}
                    <p className="text-sm font-medium">{selectedRotation.totalFiles}</p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Files Rotated</p>{" "}
                    <p className="text-sm font-medium text-green-600">
                      {selectedRotation.filesRotated}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Files Failed</p>{" "}
                    <p className="text-sm font-medium text-red-600">
                      {selectedRotation.filesFailed}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Initiated By</p>{" "}
                    <p className="text-sm font-mono">{selectedRotation.initiatedBy}</p>{" "}
                  </div>{" "}
                </div>{" "}
                {selectedRotation.rotationStatus === "failed" && selectedRotation.failedAt && (
                  <Alert variant="destructive">
                    {" "}
                    <AlertTriangle className="h-4 w-4" /> <AlertTitle>Rotation Failed</AlertTitle>{" "}
                    <AlertDescription>
                      {" "}
                      Failed at{" "}
                      {format(new Date(selectedRotation.failedAt), "MMM d, yyyy HH:mm:ss")}
                    </AlertDescription>{" "}
                  </Alert>
                )}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
                  Close
                </Button>{" "}
              </DialogFooter>{" "}
            </>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );

  if (embedded) {
    return content;
  }

  return <ScrollArea className="h-full"> {content}</ScrollArea>;
}
