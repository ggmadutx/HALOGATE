import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { UserPlus, Clock, CheckCircle2, XCircle, Building2, Eye, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ResellerClientSubmission } from "@shared/schema";
import { format } from "date-fns";

const statusColors: Record<string, string> = {
  submitted: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  under_review: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  approved: "bg-green-500/20 text-green-600 dark:text-green-400",
  provisioning: "bg-primary/20 text-primary",
  active: "bg-green-600/20 text-green-700 dark:text-green-300",
  rejected: "bg-destructive/20 text-destructive",
  churned: "bg-muted text-muted-foreground",
};

const statusLabels: Record<string, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  approved: "Approved",
  provisioning: "Provisioning",
  active: "Active",
  rejected: "Rejected",
  churned: "Churned",
};

interface SubmissionsContentProps {
  showHeader?: boolean;
}

export function SubmissionsContent({ showHeader = false }: SubmissionsContentProps) {
  const { toast } = useToast();
  const [selectedSubmission, setSelectedSubmission] = useState<ResellerClientSubmission | null>(
    null,
  );
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const {
    data: submissionsResponse,
    isLoading,
    isError,
  } = useQuery<{ data: ResellerClientSubmission[] }>({
    queryKey: ["/api/reseller-submissions"],
  });
  const submissions = submissionsResponse?.data || [];

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes: string }) => {
      return apiRequest("PATCH", `/api/reseller-submissions/${id}`, {
        status,
        halogateNotes: notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reseller-submissions"] });
      setIsDetailOpen(false);
      setSelectedSubmission(null);
      toast({ title: "Updated", description: "Submission status updated." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update submission.",
        variant: "destructive",
      });
    },
  });

  const openDetail = (submission: ResellerClientSubmission) => {
    setSelectedSubmission(submission);
    setNewStatus(submission.status || "submitted");
    setAdminNotes(submission.halogateNotes || "");
    setIsDetailOpen(true);
  };

  const pendingCount =
    submissions?.filter((s) => s.status === "submitted" || s.status === "under_review").length || 0;
  const approvedCount =
    submissions?.filter((s) => s.status === "approved" || s.status === "active").length || 0;

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-submissions-title">
            {" "}
            Partner Submissions
          </h1>{" "}
          <p className="text-muted-foreground">
            Review and process client submissions from reseller partners
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>{" "}
            <UserPlus className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-submissions">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-16" /> : submissions?.length || 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>{" "}
            <Clock className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-amber-600" data-testid="text-pending-count">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-16" /> : pendingCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-600" data-testid="text-approved-count">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-16" /> : approvedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>{" "}
            <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-conversion-rate">
              {" "}
              {isLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : submissions?.length ? (
                `${Math.round((approvedCount / submissions.length) * 100)}%`
              ) : (
                "0%"
              )}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Client Submissions</CardTitle>{" "}
          <CardDescription>All client referrals submitted by reseller</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : !submissions?.length ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-50" /> <p>No submissions yet</p>{" "}
              <p className="text-sm">Client submissions from resellers will appear here</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Submission ID</TableHead> <TableHead>Company</TableHead>{" "}
                  <TableHead>Partner Code</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Submitted</TableHead> <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {submissions && submissions.length > 0 ? (
                  submissions.map((submission) => (
                    <TableRow key={submission.id} data-testid={`row-submission-${submission.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {" "}
                          {submission.submissionNumber}
                        </code>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div>
                          {" "}
                          <p className="font-medium">{submission.clientCompanyName}</p>{" "}
                          <p className="text-xs text-muted-foreground">
                            {submission.primaryContactEmail}
                          </p>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {" "}
                          {submission.resellerPartnerCode}
                        </code>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge className={statusColors[submission.status || "submitted"]}>
                          {" "}
                          {statusLabels[submission.status || "submitted"]}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-muted-foreground text-sm">
                        {" "}
                        {submission.createdAt
                          ? format(new Date(submission.createdAt), "MMM d, yyyy")
                          : "-"}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDetail(submission)}
                          data-testid={`button-view-submission-${submission.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4 mr-1" /> Review
                        </Button>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No submissions found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Submission Details</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Review and update the status of this client submission
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedSubmission && (
            <div className="space-y-4 py-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground text-xs">Submission ID</Label>{" "}
                  <p className="font-mono">{selectedSubmission.submissionNumber}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground text-xs">Partner Code</Label>{" "}
                  <p className="font-mono">{selectedSubmission.resellerPartnerCode}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground text-xs">Company Name</Label>{" "}
                  <p className="font-medium">{selectedSubmission.clientCompanyName}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground text-xs">Contact</Label>{" "}
                  <p>{selectedSubmission.primaryContactName}</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    {selectedSubmission.primaryContactEmail}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground text-xs">Industry</Label>{" "}
                  <p>{selectedSubmission.clientIndustry || "-"}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground text-xs">Company Size</Label>{" "}
                  <p>{selectedSubmission.clientCompanySize || "-"}</p>{" "}
                </div>{" "}
              </div>{" "}
              {selectedSubmission.resellerNotes && (
                <div>
                  {" "}
                  <Label className="text-muted-foreground text-xs">Partner Notes</Label>{" "}
                  <p className="text-sm bg-muted p-3 rounded-md mt-1">
                    {" "}
                    {selectedSubmission.resellerNotes}
                  </p>{" "}
                </div>
              )}
              <div className="border-t pt-4 space-y-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="status">Update Status</Label>{" "}
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    {" "}
                    <SelectTrigger data-testid="select-status">
                      {" "}
                      <SelectValue placeholder="Select status" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="submitted">Submitted</SelectItem>{" "}
                      <SelectItem value="under_review">Under Review</SelectItem>{" "}
                      <SelectItem value="approved">Approved</SelectItem>{" "}
                      <SelectItem value="provisioning">Provisioning</SelectItem>{" "}
                      <SelectItem value="active">Active</SelectItem>{" "}
                      <SelectItem value="rejected">Rejected</SelectItem>{" "}
                      <SelectItem value="churned">Churned</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="notes">Admin Notes</Label>{" "}
                  <Textarea
                    id="notes"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add internal notes about this submission..."
                    rows={3}
                    data-testid="textarea-admin-notes"
                  />{" "}
                </div>{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={() =>
                selectedSubmission &&
                updateMutation.mutate({
                  id: selectedSubmission.id,
                  status: newStatus,
                  notes: adminNotes,
                })
              }
              disabled={updateMutation.isPending}
              data-testid="button-update-submission"
            >
              {" "}
              {updateMutation.isPending ? "Updating..." : "Update Submission"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export default function HalogateAdminPartnerSubmissions() {
  return <SubmissionsContent showHeader />;
}
