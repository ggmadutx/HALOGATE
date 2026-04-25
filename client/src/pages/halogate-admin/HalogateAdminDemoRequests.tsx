import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  Building2,
  Mail,
  Phone,
  Globe,
  Users,
  DollarSign,
  Send,
  ChevronDown,
  ChevronUp,
  History,
  PhoneCall,
  StickyNote,
  ArrowRightLeft,
  AlertTriangle,
} from "lucide-react";
import type { DemoRequest, DemoRequestFollowUp } from "@shared/schema";
import { format } from "date-fns";

export default function HalogateAdminDemoRequests() {
  const { toast } = useToast();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [followUpNotes, setFollowUpNotes] = useState<Record<string, string>>({});
  const [followUpAction, setFollowUpAction] = useState<Record<string, string>>({});

  const {
    data: demoRequests,
    isLoading,
    isError,
  } = useQuery<DemoRequest[]>({
    queryKey: ["/api/halogate-admin/demo-requests"],
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/halogate-admin/demo-requests/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/halogate-admin/demo-requests"] });
      toast({
        title: "Status updated",
        description: "Demo request status updated successfully",
      });
    },
  });

  const followUpMutation = useMutation({
    mutationFn: async ({ id, action, notes }: { id: string; action: string; notes?: string }) => {
      await apiRequest("POST", `/api/halogate-admin/demo-requests/${id}/follow-up`, {
        action,
        notes,
      });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/halogate-admin/demo-requests"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/halogate-admin/demo-requests", variables.id, "follow-ups"],
      });
      setFollowUpNotes((prev) => ({ ...prev, [variables.id]: "" }));
      setFollowUpAction((prev) => ({ ...prev, [variables.id]: "" }));
      toast({
        title: "Follow-up recorded",
        description:
          variables.action === "email_sent"
            ? "Follow-up email sent successfully"
            : "Follow-up action recorded",
      });
    },
  });

  const handleStatusUpdate = (id: string, status: string) => {
    statusMutation.mutate({ id, status });
  };

  const handleFollowUp = (id: string) => {
    const action = followUpAction[id] || "note_added";
    const notes = followUpNotes[id] || "";
    followUpMutation.mutate({ id, action, notes });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return (
          <Badge variant="secondary" data-testid={`badge-status-new`}>
            {" "}
            <Clock className="h-3 w-3 mr-1" /> New
          </Badge>
        );
      case "contacted":
        return (
          <Badge variant="outline" data-testid={`badge-status-contacted`}>
            {" "}
            <CheckCircle2 className="h-3 w-3 mr-1" /> Contacted
          </Badge>
        );
      case "scheduled":
        return (
          <Badge data-testid={`badge-status-scheduled`}>
            {" "}
            <Calendar className="h-3 w-3 mr-1" /> Scheduled
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="default" data-testid={`badge-status-completed`}>
            {" "}
            <CheckCircle2 className="h-3 w-3 mr-1" /> Completed
          </Badge>
        );
      case "declined":
        return (
          <Badge variant="destructive" data-testid={`badge-status-declined`}>
            {" "}
            <XCircle className="h-3 w-3 mr-1" /> Declined
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case "email_sent":
        return <Mail className="h-3 w-3" />;
      case "call_scheduled":
        return <PhoneCall className="h-3 w-3" />;
      case "note_added":
        return <StickyNote className="h-3 w-3" />;
      case "status_changed":
        return <ArrowRightLeft className="h-3 w-3" />;
      default:
        return <History className="h-3 w-3" />;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case "email_sent":
        return "Email Sent";
      case "call_scheduled":
        return "Call Scheduled";
      case "note_added":
        return "Note Added";
      case "status_changed":
        return "Status Changed";
      default:
        return action;
    }
  };

  const newCount = demoRequests?.filter((d) => d.status === "new").length || 0;
  const contactedCount = demoRequests?.filter((d) => d.status === "contacted").length || 0;
  const scheduledCount = demoRequests?.filter((d) => d.status === "scheduled").length || 0;
  const completedCount = demoRequests?.filter((d) => d.status === "completed").length || 0;
  const declinedCount = demoRequests?.filter((d) => d.status === "declined").length || 0;

  return (
    <div className="space-y-6" data-testid="admin-demo-requests-page">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Demo Requests
        </h1>{" "}
        <p className="text-muted-foreground">Review and manage incoming demo requests</p>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-5">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">New</CardTitle>{" "}
            <Clock className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-new-count">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-8" /> : newCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Contacted</CardTitle>{" "}
            <MessageSquare className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-contacted-count">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-8" /> : contactedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>{" "}
            <Calendar className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-scheduled-count">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-8" /> : scheduledCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Completed</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-completed-count">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-8" /> : completedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Declined</CardTitle>{" "}
            <XCircle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-declined-count">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-8" /> : declinedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>All Demo Requests</CardTitle>{" "}
          <CardDescription> {demoRequests?.length || 0} total requests</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-4" data-testid="loading-skeleton">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div
              className="flex flex-col items-center justify-center py-12 text-center"
              data-testid="error-state"
            >
              {" "}
              <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />{" "}
              <p className="text-sm font-medium">Failed to load demo requests</p>{" "}
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() =>
                  queryClient.invalidateQueries({ queryKey: ["/api/halogate-admin/demo-requests"] })
                }
              >
                Retry
              </Button>{" "}
            </div>
          ) : !demoRequests || demoRequests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="empty-state">
              {" "}
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p className="text-lg font-medium">No demo requests yet</p>{" "}
              <p className="text-sm">
                Demo requests will appear here when leads submit the form
              </p>{" "}
            </div>
          ) : (
            <div className="space-y-4">
              {" "}
              {demoRequests.map((demo) => (
                <DemoRequestCard
                  key={demo.id}
                  demo={demo}
                  isExpanded={expandedId === demo.id}
                  onToggleExpand={() => setExpandedId(expandedId === demo.id ? null : demo.id)}
                  onStatusUpdate={handleStatusUpdate}
                  onFollowUp={handleFollowUp}
                  followUpNotes={followUpNotes[demo.id] || ""}
                  onFollowUpNotesChange={(val) =>
                    setFollowUpNotes((prev) => ({ ...prev, [demo.id]: val }))
                  }
                  followUpAction={followUpAction[demo.id] || "note_added"}
                  onFollowUpActionChange={(val) =>
                    setFollowUpAction((prev) => ({ ...prev, [demo.id]: val }))
                  }
                  isStatusPending={statusMutation.isPending}
                  isFollowUpPending={followUpMutation.isPending}
                  getStatusBadge={getStatusBadge}
                  getActionIcon={getActionIcon}
                  getActionLabel={getActionLabel}
                />
              ))}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function DemoRequestCard({
  demo,
  isExpanded,
  onToggleExpand,
  onStatusUpdate,
  onFollowUp,
  followUpNotes,
  onFollowUpNotesChange,
  followUpAction,
  onFollowUpActionChange,
  isStatusPending,
  isFollowUpPending,
  getStatusBadge,
  getActionIcon,
  getActionLabel,
}: {
  demo: DemoRequest;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onStatusUpdate: (id: string, status: string) => void;
  onFollowUp: (id: string) => void;
  followUpNotes: string;
  onFollowUpNotesChange: (val: string) => void;
  followUpAction: string;
  onFollowUpActionChange: (val: string) => void;
  isStatusPending: boolean;
  isFollowUpPending: boolean;
  getStatusBadge: (status: string) => React.ReactNode;
  getActionIcon: (action: string) => React.ReactNode;
  getActionLabel: (action: string) => string;
}) {
  const { data: followUps } = useQuery<DemoRequestFollowUp[]>({
    queryKey: ["/api/halogate-admin/demo-requests", demo.id, "follow-ups"],
    enabled: isExpanded,
  });

  return (
    <Card className="overflow-visible" data-testid={`demo-card-${demo.id}`}>
      {" "}
      <div className="p-4">
        {" "}
        <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
          {" "}
          <div>
            {" "}
            <h3 className="font-semibold text-lg" data-testid={`text-company-${demo.id}`}>
              {demo.companyName}
            </h3>{" "}
            <p className="text-sm text-muted-foreground">
              {" "}
              {demo.fullName} {demo.jobTitle ? `\u2022 ${demo.jobTitle}` : ""}
            </p>{" "}
          </div>{" "}
          <div className="flex items-center gap-3 flex-wrap">
            {" "}
            {getStatusBadge(demo.status || "new")}
            <Select
              value={demo.status || "new"}
              onValueChange={(status) => onStatusUpdate(demo.id, status)}
              disabled={isStatusPending}
            >
              {" "}
              <SelectTrigger className="w-32" data-testid={`select-status-${demo.id}`}>
                {" "}
                <SelectValue />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="new">New</SelectItem>{" "}
                <SelectItem value="contacted">Contacted</SelectItem>{" "}
                <SelectItem value="scheduled">Scheduled</SelectItem>{" "}
                <SelectItem value="completed">Completed</SelectItem>{" "}
                <SelectItem value="declined">Declined</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 text-sm">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <Mail className="h-4 w-4 text-muted-foreground shrink-0" />{" "}
            <span className="truncate" data-testid={`text-email-${demo.id}`}>
              {demo.workEmail}
            </span>{" "}
          </div>{" "}
          {demo.phone && (
            <div className="flex items-center gap-2">
              {" "}
              <Phone className="h-4 w-4 text-muted-foreground shrink-0" />{" "}
              <span>{demo.phone}</span>{" "}
            </div>
          )}
          {demo.websiteUrl && (
            <div className="flex items-center gap-2">
              {" "}
              <Globe className="h-4 w-4 text-muted-foreground shrink-0" />{" "}
              <a
                href={demo.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate hover:underline"
                data-testid={`link-website-${demo.id}`}
              >
                {" "}
                {demo.websiteUrl}
              </a>{" "}
            </div>
          )}
          <div className="flex items-center gap-2">
            {" "}
            <Users className="h-4 w-4 text-muted-foreground shrink-0" />{" "}
            <span>{demo.companySize}</span>{" "}
          </div>{" "}
        </div>{" "}
        <div className="mt-4 pt-4 border-t grid gap-3 md:grid-cols-2 lg:grid-cols-3 text-sm">
          {" "}
          <div>
            {" "}
            <span className="text-muted-foreground">Industry:</span>{" "}
            <span className="font-medium">{demo.industry}</span>{" "}
          </div>{" "}
          {demo.annualBudget && (
            <div className="flex items-center gap-1">
              {" "}
              <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
              <span className="text-muted-foreground">Budget:</span>{" "}
              <span className="font-medium">{demo.annualBudget}</span>{" "}
            </div>
          )}
          {demo.timeline && (
            <div>
              {" "}
              <span className="text-muted-foreground">Timeline:</span>{" "}
              <span className="font-medium">{demo.timeline}</span>{" "}
            </div>
          )}
        </div>{" "}
        {demo.complianceChallenges && demo.complianceChallenges.length > 0 && (
          <div className="mt-4">
            {" "}
            <span className="text-sm text-muted-foreground">Challenges:</span>{" "}
            <div className="flex flex-wrap gap-2 mt-1">
              {" "}
              {demo.complianceChallenges.map((challenge, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {" "}
                  {challenge}
                </Badge>
              ))}
            </div>{" "}
          </div>
        )}
        <div className="mt-4 pt-3 border-t flex items-center justify-between gap-2 flex-wrap">
          {" "}
          <span className="text-xs text-muted-foreground">
            {" "}
            Submitted:{" "}
            {demo.createdAt
              ? format(new Date(demo.createdAt), "MMM d, yyyy 'at' h:mm a")
              : "Unknown"}
            {demo.referralSource ? ` \u2022 Source: ${demo.referralSource}` : ""}
          </span>{" "}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleExpand}
            data-testid={`button-expand-${demo.id}`}
          >
            {" "}
            <History className="h-4 w-4 mr-1" /> Follow-ups
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 ml-1" />
            ) : (
              <ChevronDown className="h-4 w-4 ml-1" />
            )}
          </Button>{" "}
        </div>{" "}
        {isExpanded && (
          <div
            className="mt-4 pt-4 border-t space-y-4"
            data-testid={`follow-up-section-${demo.id}`}
          >
            {" "}
            <div className="space-y-3">
              {" "}
              <h4 className="text-sm font-medium">Record Follow-Up</h4>{" "}
              <div className="flex gap-3 flex-wrap">
                {" "}
                <Select value={followUpAction} onValueChange={onFollowUpActionChange}>
                  {" "}
                  <SelectTrigger className="w-40" data-testid={`select-followup-action-${demo.id}`}>
                    {" "}
                    <SelectValue placeholder="Action type" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="email_sent">Send Email</SelectItem>{" "}
                    <SelectItem value="call_scheduled">Schedule Call</SelectItem>{" "}
                    <SelectItem value="note_added">Add Note</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <Textarea
                placeholder="Add notes about this follow-up..."
                value={followUpNotes}
                onChange={(e) => onFollowUpNotesChange(e.target.value)}
                className="resize-none"
                data-testid={`input-followup-notes-${demo.id}`}
              />{" "}
              <Button
                size="sm"
                onClick={() => onFollowUp(demo.id)}
                disabled={isFollowUpPending}
                data-testid={`button-send-followup-${demo.id}`}
              >
                {" "}
                <Send className="h-4 w-4 mr-1" />{" "}
                {followUpAction === "email_sent" ? "Send Follow-Up Email" : "Record Follow-Up"}
              </Button>{" "}
            </div>{" "}
            {followUps && followUps.length > 0 && (
              <div className="space-y-2">
                {" "}
                <h4 className="text-sm font-medium">History</h4>{" "}
                <div className="space-y-2">
                  {" "}
                  {followUps.map((fu) => (
                    <div
                      key={fu.id}
                      className="flex items-start gap-3 text-sm p-2 rounded-md bg-muted/50"
                      data-testid={`follow-up-entry-${fu.id}`}
                    >
                      {" "}
                      <div className="mt-0.5 text-muted-foreground">
                        {getActionIcon(fu.action)}
                      </div>{" "}
                      <div className="flex-1 min-w-0">
                        {" "}
                        <div className="flex items-center gap-2 flex-wrap">
                          {" "}
                          <span className="font-medium">{getActionLabel(fu.action)}</span>{" "}
                          <span className="text-xs text-muted-foreground">
                            {" "}
                            by {fu.performedBy || "Unknown"}
                          </span>{" "}
                          <span className="text-xs text-muted-foreground">
                            {" "}
                            {fu.createdAt
                              ? format(new Date(fu.createdAt), "MMM d, yyyy h:mm a")
                              : ""}
                          </span>{" "}
                        </div>{" "}
                        {fu.notes && <p className="text-muted-foreground mt-1">{fu.notes}</p>}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </div>
            )}
            {followUps && followUps.length === 0 && (
              <p
                className="text-sm text-muted-foreground"
                data-testid={`text-no-followups-${demo.id}`}
              >
                {" "}
                No follow-up actions recorded yet
              </p>
            )}
          </div>
        )}
      </div>{" "}
    </Card>
  );
}
