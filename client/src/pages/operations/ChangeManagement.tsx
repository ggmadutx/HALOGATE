// IT Change Management (ITIL/ISO 20000)
// Change Advisory Board (CAB) and Change Control Process

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  GitBranch,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Calendar,
  TrendingUp,
  Users,
  FileText,
  ArrowRight,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ChangeRequest {
  id: string;
  changeNumber: string;
  changeType: "emergency" | "standard" | "normal" | "pre_authorized";
  title: string;
  description: string;
  riskLevel: "critical" | "high" | "medium" | "low";
  status:
    | "draft"
    | "submitted"
    | "cab_review"
    | "approved"
    | "rejected"
    | "scheduled"
    | "implementing"
    | "completed"
    | "failed"
    | "rolled_back";
  requestedBy: string | null;
  requestedAt: string;
  approvedBy: string | null;
  approvedAt: string | null;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  affectedSystems: string | null;
}

interface CabMeeting {
  id: string;
  meetingDate: string;
  changesReviewed: number;
  changesApproved: number;
  changesRejected: number;
  attendees: any;
  minutesUrl: string | null;
}

const changeTypeLabels = {
  emergency: "Emergency",
  standard: "Standard",
  normal: "Normal",
  pre_authorized: "Pre-Authorized",
};

const statusColors = {
  draft: "bg-gray-100 text-gray-800",
  submitted: "bg-blue-100 text-blue-800",
  cab_review: "bg-purple-100 text-purple-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  scheduled: "bg-yellow-100 text-yellow-800",
  implementing: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  rolled_back: "bg-red-100 text-red-800",
};

const riskColors = {
  critical: "bg-red-100 text-red-800 border-red-300",
  high: "bg-orange-100 text-orange-800 border-orange-300",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
  low: "bg-blue-100 text-blue-800 border-blue-300",
};

export default function ChangeManagement() {
  const [location] = useLocation();
  const isAdminContext = location.startsWith("/halogate-admin");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();

  // Fetch Change Requests
  const {
    data: changes = [],
    isLoading: changesLoading,
    isError: changesError,
  } = useQuery<ChangeRequest[]>({
    queryKey: ["/api/change-management/requests"],
  });

  // Fetch CAB Meetings
  const {
    data: cabMeetings = [],
    isLoading: cabLoading,
    isError: cabError,
  } = useQuery<CabMeeting[]>({
    queryKey: ["/api/change-management/cab-meetings"],
  });

  // Update change status
  const updateChangeMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/change-management/requests/${id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/change-management/requests"] });
      toast({
        title: "Change Updated",
        description: "Change request status updated successfully",
      });
    },
  });

  // Create change request
  const createChangeMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/change-management/requests", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/change-management/requests"] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Change Request Created",
        description: "Your change request submitted for review",
      });
    },
  });

  // Calculate statistics
  const stats = {
    totalChanges: changes.length,
    pending: changes.filter((c) => ["submitted", "cab_review"].includes(c.status)).length,
    approved: changes.filter((c) => c.status === "approved").length,
    emergency: changes.filter((c) => c.changeType === "emergency").length,
  };

  const filteredChanges =
    selectedType === "all" ? changes : changes.filter((c) => c.changeType === selectedType);

  const recentCabMeeting = cabMeetings.length > 0 ? cabMeetings[0] : null;

  return (
    <div className="space-y-6">
      {" "}
      {/* Header */}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Change Management</h1>{" "}
          <p className="text-muted-foreground mt-1">
            IT Change Control & Change Advisory Board (CAB)
          </p>{" "}
        </div>{" "}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button>
              {" "}
              <GitBranch className="h-4 w-4 mr-2" /> New Change Request
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-2xl">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Create Change Request</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Submit a new change request for CAB review
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                createChangeMutation.mutate({
                  changeType: formData.get("changeType"),
                  title: formData.get("title"),
                  description: formData.get("description"),
                  justification: formData.get("justification"),
                  riskAssessment: formData.get("riskAssessment"),
                  riskLevel: formData.get("riskLevel"),
                  backoutPlan: formData.get("backoutPlan"),
                  affectedSystems: formData.get("affectedSystems"),
                });
              }}
            >
              {" "}
              <div className="space-y-4 py-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="changeType">Change Type</Label>{" "}
                  <Select name="changeType" required>
                    {" "}
                    <SelectTrigger>
                      {" "}
                      <SelectValue placeholder="Select type" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="normal">Normal</SelectItem>{" "}
                      <SelectItem value="standard">Standard</SelectItem>{" "}
                      <SelectItem value="emergency">Emergency</SelectItem>{" "}
                      <SelectItem value="pre_authorized">Pre-Authorized</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="title">Title</Label>{" "}
                  <Input
                    id="title"
                    name="title"
                    required
                    placeholder="Brief description of change"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="description">Description</Label>{" "}
                  <Textarea
                    id="description"
                    name="description"
                    required
                    placeholder="Detailed description of what will change..."
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="justification">Business Justification</Label>{" "}
                  <Textarea
                    id="justification"
                    name="justification"
                    required
                    placeholder="Why is this change needed?"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="riskLevel">Risk Level</Label>{" "}
                  <Select name="riskLevel" required>
                    {" "}
                    <SelectTrigger>
                      {" "}
                      <SelectValue placeholder="Select risk level" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="low">Low</SelectItem>{" "}
                      <SelectItem value="medium">Medium</SelectItem>{" "}
                      <SelectItem value="high">High</SelectItem>{" "}
                      <SelectItem value="critical">Critical</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="riskAssessment">Risk Assessment</Label>{" "}
                  <Textarea
                    id="riskAssessment"
                    name="riskAssessment"
                    required
                    placeholder="What could go wrong? Impact analysis..."
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="backoutPlan">Backout Plan</Label>{" "}
                  <Textarea
                    id="backoutPlan"
                    name="backoutPlan"
                    required
                    placeholder="How to rollback if the change fails..."
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="affectedSystems">Affected Systems</Label>{" "}
                  <Input
                    id="affectedSystems"
                    name="affectedSystems"
                    placeholder="System names, comma-separated"
                  />{" "}
                </div>{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button type="submit" disabled={createChangeMutation.isPending}>
                  {" "}
                  {createChangeMutation.isPending ? "Submitting..." : "Submit Change Request"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Changes</CardTitle>{" "}
            <GitBranch className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{stats.totalChanges}</div>{" "}
            <p className="text-xs text-muted-foreground"> All time changes</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>{" "}
            <Clock className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{stats.pending}</div>{" "}
            <p className="text-xs text-muted-foreground"> Awaiting CAB approval</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{stats.approved}</div>{" "}
            <p className="text-xs text-muted-foreground"> Ready to implement</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Emergency Changes</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-600">{stats.emergency}</div>{" "}
            <p className="text-xs text-muted-foreground"> Expedited approvals</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Tabs */}
      <Tabs defaultValue="changes" className="w-full">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="changes">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Change Requests
          </TabsTrigger>{" "}
          <TabsTrigger value="cab">
            {" "}
            <Users className="h-4 w-4 mr-2" /> CAB Meetings
          </TabsTrigger>{" "}
        </TabsList>{" "}
        {/* Changes Tab */}
        <TabsContent value="changes">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <CardTitle>Change Requests</CardTitle>{" "}
                  <CardDescription>Track all IT changes</CardDescription>{" "}
                </div>{" "}
                <Select value={selectedType} onValueChange={setSelectedType}>
                  {" "}
                  <SelectTrigger className="w-[200px]">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Types</SelectItem>{" "}
                    <SelectItem value="emergency">Emergency</SelectItem>{" "}
                    <SelectItem value="standard">Standard</SelectItem>{" "}
                    <SelectItem value="normal">Normal</SelectItem>{" "}
                    <SelectItem value="pre_authorized">Pre-Authorized</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {changesLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading changes...</div>
              ) : filteredChanges.length === 0 ? (
                <div className="text-center py-12">
                  {" "}
                  <GitBranch className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                  <h3 className="text-lg font-medium">No Change Requests</h3>{" "}
                  <p className="text-muted-foreground mt-2">
                    Create your first change request to get started
                  </p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Change #</TableHead> <TableHead>Title</TableHead>{" "}
                      <TableHead>Type</TableHead> <TableHead>Risk</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Requested</TableHead>{" "}
                      <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {filteredChanges.map((change) => (
                      <TableRow key={change.id}>
                        {" "}
                        <TableCell className="font-medium"> {change.changeNumber}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="max-w-xs">
                            {" "}
                            <div className="font-medium">{change.title}</div>{" "}
                            <div className="text-xs text-muted-foreground line-clamp-1">
                              {" "}
                              {change.description}
                            </div>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">
                            {" "}
                            {changeTypeLabels[change.changeType]}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge className={riskColors[change.riskLevel]}>
                            {" "}
                            {(change.riskLevel || "unknown").toUpperCase()}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge className={statusColors[change.status]}>
                            {" "}
                            {(change.status || "unknown").replace(/_/g, " ").toUpperCase()}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">
                          {" "}
                          {new Date(change.requestedAt).toLocaleDateString()}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Select
                            onValueChange={(value) => {
                              updateChangeMutation.mutate({
                                id: change.id,
                                status: value,
                              });
                            }}
                          >
                            {" "}
                            <SelectTrigger className="w-[140px]">
                              {" "}
                              <SelectValue placeholder="Update" />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="cab_review">Submit to CAB</SelectItem>{" "}
                              <SelectItem value="approved">Approve</SelectItem>{" "}
                              <SelectItem value="rejected">Reject</SelectItem>{" "}
                              <SelectItem value="scheduled">Schedule</SelectItem>{" "}
                              <SelectItem value="implementing">Implementing</SelectItem>{" "}
                              <SelectItem value="completed">Complete</SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* CAB Meetings Tab */}
        <TabsContent value="cab">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Change Advisory Board Meetings</CardTitle>{" "}
              <CardDescription>Review CAB meeting history and decisions</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {cabLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading meetings...</div>
              ) : cabMeetings.length === 0 ? (
                <div className="text-center py-12">
                  {" "}
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                  <h3 className="text-lg font-medium">No CAB Meetings Recorded</h3>{" "}
                  <p className="text-muted-foreground mt-2">
                    CAB meeting records will appear here
                  </p>{" "}
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {recentCabMeeting && (
                    <div className="border rounded-lg p-4">
                      {" "}
                      <div className="flex items-center justify-between mb-4">
                        {" "}
                        <div>
                          {" "}
                          <h3 className="font-semibold">Most Recent CAB Meeting</h3>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            {new Date(recentCabMeeting.meetingDate).toLocaleDateString()}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-3 gap-4">
                        {" "}
                        <div>
                          {" "}
                          <div className="text-2xl font-bold">
                            {recentCabMeeting.changesReviewed}
                          </div>{" "}
                          <div className="text-xs text-muted-foreground">Changes Reviewed</div>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <div className="text-2xl font-bold text-green-600">
                            {recentCabMeeting.changesApproved}
                          </div>{" "}
                          <div className="text-xs text-muted-foreground">Approved</div>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <div className="text-2xl font-bold text-red-600">
                            {recentCabMeeting.changesRejected}
                          </div>{" "}
                          <div className="text-xs text-muted-foreground">Rejected</div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  )}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Meeting Date</TableHead> <TableHead>Changes Reviewed</TableHead>{" "}
                        <TableHead>Approved</TableHead> <TableHead>Rejected</TableHead>{" "}
                        <TableHead>Approval Rate</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {cabMeetings.map((meeting) => (
                        <TableRow key={meeting.id}>
                          {" "}
                          <TableCell className="font-medium">
                            {" "}
                            {new Date(meeting.meetingDate).toLocaleDateString()}
                          </TableCell>{" "}
                          <TableCell>{meeting.changesReviewed}</TableCell>{" "}
                          <TableCell className="text-green-600">
                            {meeting.changesApproved}
                          </TableCell>{" "}
                          <TableCell className="text-red-600">{meeting.changesRejected}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            {meeting.changesReviewed > 0
                              ? `${Math.round((meeting.changesApproved / meeting.changesReviewed) * 100)}%`
                              : "N/A"}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related change and operations tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link
              href={
                isAdminContext
                  ? "/halogate-admin/workflow-builder"
                  : "/automation-hub?tab=workflows"
              }
            >
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-automation-studio"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Automation Studio</p>{" "}
                  <p className="text-sm text-muted-foreground">Workflow automation</p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href={isAdminContext ? "/halogate-admin/audit-log" : "/audit-log"}>
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-center"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Audit Center</p>{" "}
                  <p className="text-sm text-muted-foreground">Audit findings and reviews</p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link
              href={
                isAdminContext ? "/halogate-admin/frameworks" : "/controls-library?framework=SOX"
              }
            >
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-sox-compliance"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">SOX Compliance</p>{" "}
                  <p className="text-sm text-muted-foreground">SOX 404 controls</p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link
              href={isAdminContext ? "/halogate-admin/escalations" : "/incident-hub?tab=command"}
            >
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-incident-command"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Incident Command</p>{" "}
                  <p className="text-sm text-muted-foreground">Incident management</p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
