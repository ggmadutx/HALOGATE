import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Layers,
  CheckCircle2,
  XCircle,
  Building2,
  Users,
  History,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Server,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";

interface ResellerPartner {
  id: string;
  companyName: string;
  partnerCode: string;
  tier: string;
  contactName: string;
  contactEmail: string;
  isActive: boolean;
  createdAt: string;
}

interface ResellerClientSubmission {
  id: string;
  clientCompanyName: string;
  clientIndustry: string;
  selectedTier: string;
  resellerPartnerCode: string;
  status: string;
  estimatedSeats: number;
  createdAt: string;
}

interface PortalActivityLog {
  id: string;
  action: string;
  resource: string;
  userId: string | null;
  portalType: string;
  metadata: Record<string, any>;
  occurredAt: string;
}

interface BulkOperationResult {
  success: boolean;
  totalProcessed: number;
  successCount: number;
  failureCount: number;
  results: Array<{
    id: string;
    success: boolean;
    message: string;
    error?: string;
  }>;
  operationId: string;
}

export default function BulkOperations() {
  const { toast } = useToast();
  const [selectedPartners, setSelectedPartners] = useState<Set<string>>(new Set());
  const [selectedSubmissions, setSelectedSubmissions] = useState<Set<string>>(new Set());
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: "approve" | "provision";
    count: number;
  }>({ open: false, type: "approve", count: 0 });

  const {
    data: pendingPartners,
    isLoading: loadingPartners,
    isError: partnersError,
  } = useQuery<ResellerPartner[]>({
    queryKey: ["/api/platform/bulk/pending-partners"],
  });

  const {
    data: approvedSubmissions,
    isLoading: loadingSubmissions,
    isError: submissionsError,
  } = useQuery<ResellerClientSubmission[]>({
    queryKey: ["/api/platform/bulk/approved-submissions"],
  });

  const {
    data: operationHistory,
    isLoading: loadingHistory,
    isError: historyError,
  } = useQuery<PortalActivityLog[]>({
    queryKey: ["/api/platform/bulk/operation-history"],
  });

  const bulkApproveMutation = useMutation<BulkOperationResult, Error, string[]>({
    mutationFn: async (partnerIds) => {
      const response = await apiRequest("POST", "/api/platform/bulk/approve-partners", {
        partnerIds,
      });
      return response.json();
    },
    onSuccess: (result) => {
      toast({
        title: "Bulk Approval Complete",
        description: `Approved${result.successCount}of${result.totalProcessed}partners`,
        variant: result.failureCount === 0 ? "default" : "destructive",
      });
      setSelectedPartners(new Set());
      queryClient.invalidateQueries({ queryKey: ["/api/platform/bulk/pending-partners"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/bulk/operation-history"] });
    },
    onError: (error) => {
      toast({
        title: "Bulk Approval Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const bulkProvisionMutation = useMutation<BulkOperationResult, Error, string[]>({
    mutationFn: async (submissionIds) => {
      const response = await apiRequest("POST", "/api/platform/bulk/provision-tenants", {
        submissionIds,
      });
      return response.json();
    },
    onSuccess: (result) => {
      toast({
        title: "Bulk Provisioning Complete",
        description: `Provisioned${result.successCount}of${result.totalProcessed}tenants`,
        variant: result.failureCount === 0 ? "default" : "destructive",
      });
      setSelectedSubmissions(new Set());
      queryClient.invalidateQueries({ queryKey: ["/api/platform/bulk/approved-submissions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/bulk/operation-history"] });
    },
    onError: (error) => {
      toast({
        title: "Bulk Provisioning Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSelectAllPartners = (checked: boolean) => {
    if (checked && pendingPartners) {
      setSelectedPartners(new Set(pendingPartners.map((p) => p.id)));
    } else {
      setSelectedPartners(new Set());
    }
  };

  const handleSelectPartner = (partnerId: string, checked: boolean) => {
    const newSet = new Set(selectedPartners);
    if (checked) {
      newSet.add(partnerId);
    } else {
      newSet.delete(partnerId);
    }
    setSelectedPartners(newSet);
  };

  const handleSelectAllSubmissions = (checked: boolean) => {
    if (checked && approvedSubmissions) {
      setSelectedSubmissions(new Set(approvedSubmissions.map((s) => s.id)));
    } else {
      setSelectedSubmissions(new Set());
    }
  };

  const handleSelectSubmission = (submissionId: string, checked: boolean) => {
    const newSet = new Set(selectedSubmissions);
    if (checked) {
      newSet.add(submissionId);
    } else {
      newSet.delete(submissionId);
    }
    setSelectedSubmissions(newSet);
  };

  const handleBulkApprove = () => {
    setConfirmDialog({
      open: true,
      type: "approve",
      count: selectedPartners.size,
    });
  };

  const handleBulkProvision = () => {
    setConfirmDialog({
      open: true,
      type: "provision",
      count: selectedSubmissions.size,
    });
  };

  const confirmBulkOperation = () => {
    if (confirmDialog.type === "approve") {
      bulkApproveMutation.mutate(Array.from(selectedPartners));
    } else {
      bulkProvisionMutation.mutate(Array.from(selectedSubmissions));
    }
    setConfirmDialog({ open: false, type: "approve", count: 0 });
  };

  const formatActionLabel = (action: string) => {
    return action.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1
            className="text-2xl font-semibold flex items-center gap-2"
            data-testid="text-page-title"
          >
            {" "}
            <Layers className="h-6 w-6" /> Bulk Operations
          </h1>{" "}
          <p className="text-muted-foreground">
            Execute batch operations on partners, submissions
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs defaultValue="approvals" className="space-y-4">
        {" "}
        <TabsList data-testid="tabs-bulk-operations">
          {" "}
          <TabsTrigger value="approvals" data-testid="tab-partner-approvals">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Partner Approvals
            {pendingPartners && pendingPartners.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {" "}
                {pendingPartners.length}
              </Badge>
            )}
          </TabsTrigger>{" "}
          <TabsTrigger value="provisioning" data-testid="tab-tenant-provisioning">
            {" "}
            <Server className="h-4 w-4 mr-2" /> Tenant Provisioning
            {approvedSubmissions && approvedSubmissions.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {" "}
                {approvedSubmissions.length}
              </Badge>
            )}
          </TabsTrigger>{" "}
          <TabsTrigger value="history" data-testid="tab-operations-history">
            {" "}
            <History className="h-4 w-4 mr-2" /> Operations History
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="approvals">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Building2 className="h-5 w-5" /> Pending Partner Approvals
                </CardTitle>{" "}
                <CardDescription>Review and approve partner applications in</CardDescription>{" "}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    queryClient.invalidateQueries({
                      queryKey: ["/api/platform/bulk/pending-partners"],
                    })
                  }
                  data-testid="button-refresh-partners"
                >
                  {" "}
                  <RefreshCw className="h-4 w-4 mr-2" /> Refresh
                </Button>{" "}
                <Button
                  onClick={handleBulkApprove}
                  disabled={selectedPartners.size === 0 || bulkApproveMutation.isPending}
                  data-testid="button-bulk-approve"
                >
                  {" "}
                  {bulkApproveMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                  )}
                  Approve Selected ({selectedPartners.size})
                </Button>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {loadingPartners ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : pendingPartners && pendingPartners.length > 0 ? (
                <ScrollArea className="h-[400px]">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead className="w-12">
                          {" "}
                          <Checkbox
                            checked={
                              pendingPartners.length > 0 &&
                              selectedPartners.size === pendingPartners.length
                            }
                            onCheckedChange={handleSelectAllPartners}
                            data-testid="checkbox-select-all-partners"
                          />{" "}
                        </TableHead>{" "}
                        <TableHead>Company</TableHead> <TableHead>Partner Code</TableHead>{" "}
                        <TableHead>Tier</TableHead> <TableHead>Contact</TableHead>{" "}
                        <TableHead>Submitted</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {pendingPartners.map((partner) => (
                        <TableRow key={partner.id} data-testid={`row-partner-${partner.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <Checkbox
                              checked={selectedPartners.has(partner.id)}
                              onCheckedChange={(checked) =>
                                handleSelectPartner(partner.id, !!checked)
                              }
                              data-testid={`checkbox-partner-${partner.id}`}
                            />{" "}
                          </TableCell>{" "}
                          <TableCell className="font-medium">{partner.companyName}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline">{partner.partnerCode}</Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="secondary">{partner.tier || "registered"}</Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="text-sm">
                              {" "}
                              <div>{partner.contactName}</div>{" "}
                              <div className="text-muted-foreground">
                                {partner.contactEmail}
                              </div>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {format(new Date(partner.createdAt), "MMM d, yyyy")}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <CheckCircle2 className="h-12 w-12 mb-4 opacity-50" />{" "}
                  <p>No pending partner applications</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="provisioning">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Server className="h-5 w-5" /> Approved Submissions Awaiting Provisioning
                </CardTitle>{" "}
                <CardDescription>
                  Provision tenants for approved client submissions
                </CardDescription>{" "}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    queryClient.invalidateQueries({
                      queryKey: ["/api/platform/bulk/approved-submissions"],
                    })
                  }
                  data-testid="button-refresh-submissions"
                >
                  {" "}
                  <RefreshCw className="h-4 w-4 mr-2" /> Refresh
                </Button>{" "}
                <Button
                  onClick={handleBulkProvision}
                  disabled={selectedSubmissions.size === 0 || bulkProvisionMutation.isPending}
                  data-testid="button-bulk-provision"
                >
                  {" "}
                  {bulkProvisionMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Server className="h-4 w-4 mr-2" />
                  )}
                  Provision Selected ({selectedSubmissions.size})
                </Button>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {loadingSubmissions ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : approvedSubmissions && approvedSubmissions.length > 0 ? (
                <ScrollArea className="h-[400px]">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead className="w-12">
                          {" "}
                          <Checkbox
                            checked={
                              approvedSubmissions.length > 0 &&
                              selectedSubmissions.size === approvedSubmissions.length
                            }
                            onCheckedChange={handleSelectAllSubmissions}
                            data-testid="checkbox-select-all-submissions"
                          />{" "}
                        </TableHead>{" "}
                        <TableHead>Company</TableHead> <TableHead>Industry</TableHead>{" "}
                        <TableHead>Tier</TableHead> <TableHead>Seats</TableHead>{" "}
                        <TableHead>Partner</TableHead> <TableHead>Submitted</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {approvedSubmissions.map((submission) => (
                        <TableRow
                          key={submission.id}
                          data-testid={`row-submission-${submission.id}`}
                        >
                          {" "}
                          <TableCell>
                            {" "}
                            <Checkbox
                              checked={selectedSubmissions.has(submission.id)}
                              onCheckedChange={(checked) =>
                                handleSelectSubmission(submission.id, !!checked)
                              }
                              data-testid={`checkbox-submission-${submission.id}`}
                            />{" "}
                          </TableCell>{" "}
                          <TableCell className="font-medium">
                            {submission.clientCompanyName}
                          </TableCell>{" "}
                          <TableCell>{submission.clientIndustry}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="secondary">{submission.selectedTier}</Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>{submission.estimatedSeats}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline">{submission.resellerPartnerCode}</Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {format(new Date(submission.createdAt), "MMM d, yyyy")}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <CheckCircle2 className="h-12 w-12 mb-4 opacity-50" />{" "}
                  <p>No approved submissions awaiting provisioning</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="history">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <History className="h-5 w-5" /> Bulk Operations History
                </CardTitle>{" "}
                <CardDescription>
                  Recent bulk operations performed by administrators
                </CardDescription>{" "}
              </div>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  queryClient.invalidateQueries({
                    queryKey: ["/api/platform/bulk/operation-history"],
                  })
                }
                data-testid="button-refresh-history"
              >
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Refresh
              </Button>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {loadingHistory ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : operationHistory && operationHistory.length > 0 ? (
                <ScrollArea className="h-[400px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {operationHistory.map((log) => (
                      <Card key={log.id} className="p-4" data-testid={`card-operation-${log.id}`}>
                        {" "}
                        <div className="flex items-start justify-between gap-4">
                          {" "}
                          <div className="flex-1">
                            {" "}
                            <div className="flex items-center gap-2 mb-1">
                              {" "}
                              <Badge variant={log.metadata?.success ? "default" : "destructive"}>
                                {" "}
                                {log.metadata?.success ? (
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                ) : (
                                  <XCircle className="h-3 w-3 mr-1" />
                                )}
                                {formatActionLabel(log.action)}
                              </Badge>{" "}
                              <span className="text-sm text-muted-foreground">
                                {" "}
                                on {log.resource}
                              </span>{" "}
                            </div>{" "}
                            <div className="text-sm text-muted-foreground space-y-1">
                              {" "}
                              {log.metadata?.totalProcessed !== undefined && (
                                <p>
                                  {" "}
                                  Processed: {log.metadata.successCount}/
                                  {log.metadata.totalProcessed} succeeded
                                  {log.metadata.failureCount > 0 && (
                                    <span className="text-destructive ml-1">
                                      {" "}
                                      ({log.metadata.failureCount} failed)
                                    </span>
                                  )}
                                </p>
                              )}
                              {log.metadata?.operationId && (
                                <p className="font-mono text-xs">ID: {log.metadata.operationId}</p>
                              )}
                            </div>{" "}
                          </div>{" "}
                          <div className="text-right text-sm text-muted-foreground">
                            {" "}
                            {format(new Date(log.occurredAt), "MMM d, yyyy")}
                            <br /> {format(new Date(log.occurredAt), "h:mm a")}
                          </div>{" "}
                        </div>{" "}
                      </Card>
                    ))}
                  </div>{" "}
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <History className="h-12 w-12 mb-4 opacity-50" />{" "}
                  <p>No bulk operations history</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog({ ...confirmDialog, open })}
      >
        {" "}
        <DialogContent data-testid="dialog-confirm-bulk">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-5 w-5 text-yellow-500" /> Confirm Bulk Operation
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {confirmDialog.type === "approve" ? (
                <>
                  {" "}
                  You are about to approve <strong>{confirmDialog.count}</strong> partner
                  application(s). This action will activate these partners and allow them to submit
                  client deals.
                </>
              ) : (
                <>
                  {" "}
                  You are about to provision <strong>{confirmDialog.count}</strong> tenant(s). This
                  will create full privacy programs for each client submission.
                </>
              )}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setConfirmDialog({ open: false, type: "approve", count: 0 })}
              data-testid="button-cancel-bulk"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={confirmBulkOperation}
              disabled={bulkApproveMutation.isPending || bulkProvisionMutation.isPending}
              data-testid="button-confirm-bulk"
            >
              {" "}
              {(bulkApproveMutation.isPending || bulkProvisionMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {confirmDialog.type === "approve" ? "Approve Partners" : "Provision Tenants"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
