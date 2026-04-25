import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Send,
  ArrowLeft,
  AlertTriangle,
  Timer,
  Inbox,
  Building2,
  Users,
  Filter,
} from "lucide-react";
import { format, formatDistanceToNow, differenceInHours } from "date-fns";
import type { SupportTicket, TicketComment, OrgProfile } from "@shared/schema";
import {
  type SupportTicketStatus,
  type SupportTicketPriority,
  getSupportTicketStatusBadgeVariant,
  getSupportTicketPriorityBadgeVariant,
  getSupportTicketStatusLabel,
  getSupportTicketPriorityLabel,
} from "@shared/status-enums";

const categoryConfig: Record<string, { label: string }> = {
  technical_issue: { label: "Technical Issue" },
  feature_request: { label: "Feature Request" },
  compliance_question: { label: "Compliance Question" },
  billing_inquiry: { label: "Billing Inquiry" },
  account_access: { label: "Account Access" },
  data_request: { label: "Data Request" },
  integration_help: { label: "Integration Help" },
  training_support: { label: "Training Support" },
  security_concern: { label: "Security Concern" },
  general_inquiry: { label: "General Inquiry" },
};

const priorityConfig: Record<string, { label: string }> = {
  critical: { label: "Critical" },
  high: { label: "High" },
  medium: { label: "Medium" },
  low: { label: "Low" },
};

function getSlaIndicator(
  deadline: Date | null,
  breached: boolean | null,
): { color: string; label: string; badgeColor: string } {
  if (breached) {
    return {
      color: "text-red-600 dark:text-red-400",
      label: "SLA Breached",
      badgeColor: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    };
  }
  if (!deadline) {
    return {
      color: "text-muted-foreground",
      label: "No SLA",
      badgeColor: "bg-slate-100 text-slate-800 dark:bg-slate-800/30 dark:text-slate-400",
    };
  }

  const hoursRemaining = differenceInHours(new Date(deadline), new Date());

  if (hoursRemaining < 0) {
    return {
      color: "text-red-600 dark:text-red-400",
      label: "SLA Breached",
      badgeColor: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    };
  }
  if (hoursRemaining < 8) {
    return {
      color: "text-red-600 dark:text-red-400",
      label: `${hoursRemaining}h remaining`,
      badgeColor: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    };
  }
  if (hoursRemaining < 24) {
    return {
      color: "text-amber-600 dark:text-amber-400",
      label: `${hoursRemaining}h remaining`,
      badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    };
  }
  return {
    color: "text-green-600 dark:text-green-400",
    label: `${hoursRemaining}h remaining`,
    badgeColor: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  };
}

interface TicketWithComments extends SupportTicket {
  comments?: TicketComment[];
  orgName?: string;
}

interface ClientOrg {
  id: string;
  name: string;
}

export default function ResellerSupport() {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [clientFilter, setClientFilter] = useState<string>("all");
  const { toast } = useToast();

  const {
    data: tickets,
    isLoading,
    isError,
  } = useQuery<(SupportTicket & { orgName?: string })[]>({
    queryKey: ["/api/support/tickets"],
  });

  const { data: ticketStats } = useQuery<{
    total: number;
    open: number;
    pendingResponse: number;
    resolved: number;
    slaAtRisk: number;
  }>({
    queryKey: ["/api/support/tickets/stats"],
  });

  const { data: selectedTicket, isLoading: isLoadingTicket } = useQuery<TicketWithComments>({
    queryKey: ["/api/support/tickets", selectedTicketId],
    enabled: !!selectedTicketId,
  });

  const { data: clientOrgs } = useQuery<ClientOrg[]>({
    queryKey: ["/api/reseller/clients"],
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ ticketId, content }: { ticketId: string; content: string }) => {
      return apiRequest("POST", `/api/support/tickets/${ticketId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets", selectedTicketId] });
      setNewComment("");
      toast({
        title: "Reply Sent",
        description: "Your reply has been added to the ticket.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send reply.",
        variant: "destructive",
      });
    },
  });

  const handleAddComment = () => {
    if (!selectedTicketId || !newComment.trim()) return;
    addCommentMutation.mutate({ ticketId: selectedTicketId, content: newComment });
  };

  const filteredTickets =
    tickets?.filter((ticket) => {
      if (statusFilter !== "all") {
        if (statusFilter === "open" && !["open", "reopened"].includes(ticket.status || ""))
          return false;
        if (statusFilter === "in_progress" && ticket.status !== "in_progress") return false;
        if (statusFilter === "resolved" && !["resolved", "closed"].includes(ticket.status || ""))
          return false;
      }
      if (priorityFilter !== "all" && ticket.priority !== priorityFilter) return false;
      if (clientFilter !== "all" && ticket.orgProfileId !== clientFilter) return false;
      return true;
    }) || [];

  const openTickets = filteredTickets.filter((t) =>
    ["open", "in_progress", "waiting_customer", "waiting_vendor", "escalated", "reopened"].includes(
      t.status || "",
    ),
  );
  const resolvedTickets = filteredTickets.filter((t) =>
    ["resolved", "closed"].includes(t.status || ""),
  );

  if (selectedTicketId && selectedTicket) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedTicketId(null)}
            data-testid="button-back-to-list"
          >
            {" "}
            <ArrowLeft className="h-4 w-4" />{" "}
          </Button>{" "}
          <div className="flex-1">
            {" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <h1 className="text-2xl font-semibold" data-testid="text-ticket-number">
                {" "}
                {selectedTicket.ticketNumber}
              </h1>{" "}
              <Badge
                variant={getSupportTicketStatusBadgeVariant(
                  (selectedTicket.status as SupportTicketStatus) || "open",
                )}
              >
                {" "}
                {getSupportTicketStatusLabel(
                  (selectedTicket.status as SupportTicketStatus) || "open",
                )}
              </Badge>{" "}
              <Badge
                variant={getSupportTicketPriorityBadgeVariant(
                  (selectedTicket.priority as SupportTicketPriority) || "medium",
                )}
              >
                {" "}
                {getSupportTicketPriorityLabel(
                  (selectedTicket.priority as SupportTicketPriority) || "medium",
                )}
              </Badge>{" "}
            </div>{" "}
            <p className="text-muted-foreground mt-1">{selectedTicket.subject}</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid gap-6 lg:grid-cols-3">
          {" "}
          <div className="lg:col-span-2 space-y-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Description</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <p className="text-sm whitespace-pre-wrap" data-testid="text-ticket-description">
                  {" "}
                  {selectedTicket.description}
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-lg">
                  {" "}
                  <MessageSquare className="h-5 w-5" /> Conversation
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {isLoadingTicket ? (
                  <Skeleton className="h-24" />
                ) : selectedTicket.comments && selectedTicket.comments.length > 0 ? (
                  <ScrollArea className="h-[300px] pr-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      {selectedTicket.comments
                        .filter((comment) => !comment.isInternal)
                        .map((comment) => (
                          <div
                            key={comment.id}
                            className={`p-4 rounded-md ${
                              comment.authorRole === "customer" || comment.authorRole === "reseller"
                                ? "bg-muted/50 ml-0 mr-8"
                                : "bg-primary/5 ml-8 mr-0"
                            }`}
                            data-testid={`comment-${comment.id}`}
                          >
                            {" "}
                            <div className="flex items-center justify-between gap-2 mb-2">
                              {" "}
                              <span className="font-medium text-sm">
                                {comment.authorName || "Support Team"}
                              </span>{" "}
                              <span className="text-xs text-muted-foreground">
                                {" "}
                                {comment.createdAt
                                  ? formatDistanceToNow(new Date(comment.createdAt), {
                                      addSuffix: true,
                                    })
                                  : "-"}
                              </span>{" "}
                            </div>{" "}
                            <p className="text-sm whitespace-pre-wrap">{comment.content}</p>{" "}
                          </div>
                        ))}
                    </div>{" "}
                  </ScrollArea>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No replies yet</p>
                )}
                {selectedTicket.status !== "closed" && selectedTicket.status !== "resolved" && (
                  <div className="flex gap-2 pt-4 border-t">
                    {" "}
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Type your reply..."
                      className="flex-1"
                      rows={3}
                      data-testid="textarea-new-comment"
                    />{" "}
                    <Button
                      onClick={handleAddComment}
                      disabled={!newComment.trim() || addCommentMutation.isPending}
                      size="icon"
                      className="self-end"
                      data-testid="button-send-comment"
                      aria-label="Send"
                    >
                      {" "}
                      <Send className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Ticket Details</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4 text-sm">
                {" "}
                {selectedTicket.orgName && (
                  <div className="flex justify-between gap-2">
                    {" "}
                    <span className="text-muted-foreground">Organization</span>{" "}
                    <span className="font-medium" data-testid="text-ticket-org">
                      {" "}
                      {selectedTicket.orgName}
                    </span>{" "}
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  {" "}
                  <span className="text-muted-foreground">Category</span>{" "}
                  <span className="font-medium" data-testid="text-ticket-category">
                    {" "}
                    {categoryConfig[selectedTicket.category]?.label || selectedTicket.category}
                  </span>{" "}
                </div>{" "}
                <div className="flex justify-between gap-2">
                  {" "}
                  <span className="text-muted-foreground">Created</span>{" "}
                  <span className="font-medium" data-testid="text-ticket-created">
                    {" "}
                    {selectedTicket.createdAt
                      ? format(new Date(selectedTicket.createdAt), "MMM d, yyyy h:mm a")
                      : "-"}
                  </span>{" "}
                </div>{" "}
                {selectedTicket.slaResponseDeadline && (
                  <div className="flex justify-between gap-2">
                    {" "}
                    <span className="text-muted-foreground">Response SLA</span>{" "}
                    <span
                      className={`font-medium ${getSlaIndicator(selectedTicket.slaResponseDeadline, selectedTicket.slaBreached).color}`}
                      data-testid="text-ticket-sla"
                    >
                      {" "}
                      {
                        getSlaIndicator(
                          selectedTicket.slaResponseDeadline,
                          selectedTicket.slaBreached,
                        ).label
                      }
                    </span>{" "}
                  </div>
                )}
                {selectedTicket.firstResponseAt && (
                  <div className="flex justify-between gap-2">
                    {" "}
                    <span className="text-muted-foreground">First Response</span>{" "}
                    <span className="font-medium">
                      {" "}
                      {format(new Date(selectedTicket.firstResponseAt), "MMM d, yyyy h:mm a")}
                    </span>{" "}
                  </div>
                )}
                {selectedTicket.resolvedAt && (
                  <div className="flex justify-between gap-2">
                    {" "}
                    <span className="text-muted-foreground">Resolved</span>{" "}
                    <span className="font-medium">
                      {" "}
                      {format(new Date(selectedTicket.resolvedAt), "MMM d, yyyy h:mm a")}
                    </span>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Client Support
          </h1>{" "}
          <p className="text-muted-foreground mt-1">Manage support tickets from your client</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="stat-total-tickets">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Total Client Tickets</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Users className="h-5 w-5 text-muted-foreground" />{" "}
              <span className="text-2xl font-semibold">
                {ticketStats?.total ?? tickets?.length ?? 0}
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-open-tickets">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Open</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Inbox className="h-5 w-5 text-blue-500" />{" "}
              <span className="text-2xl font-semibold">{ticketStats?.open ?? 0}</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending-response">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Pending Response</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Clock className="h-5 w-5 text-amber-500" />{" "}
              <span className="text-2xl font-semibold">
                {ticketStats?.pendingResponse ?? 0}
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-sla-at-risk">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>SLA At Risk</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-5 w-5 text-red-500" />{" "}
              <span className="text-2xl font-semibold">{ticketStats?.slaAtRisk ?? 0}</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Ticket className="h-5 w-5" /> Client Tickets
              </CardTitle>{" "}
              <CardDescription>
                Support requests from your client organizations
              </CardDescription>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <Filter className="h-4 w-4 text-muted-foreground" />{" "}
              <Select value={clientFilter} onValueChange={setClientFilter}>
                {" "}
                <SelectTrigger className="w-[180px]" data-testid="select-client-filter">
                  {" "}
                  <SelectValue placeholder="All Clients" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Clients</SelectItem>{" "}
                  {clientOrgs?.map((org) => (
                    <SelectItem key={org.id} value={org.id}>
                      {" "}
                      {org.name}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                {" "}
                <SelectTrigger className="w-[140px]" data-testid="select-priority-filter">
                  {" "}
                  <SelectValue placeholder="Priority" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Priorities</SelectItem>{" "}
                  {Object.entries(priorityConfig).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>
                      {" "}
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            {" "}
            <TabsList data-testid="tabs-status-filter">
              {" "}
              <TabsTrigger value="all" data-testid="tab-all">
                All
              </TabsTrigger>{" "}
              <TabsTrigger value="open" data-testid="tab-open">
                Open
              </TabsTrigger>{" "}
              <TabsTrigger value="in_progress" data-testid="tab-in-progress">
                In Progress
              </TabsTrigger>{" "}
              <TabsTrigger value="resolved" data-testid="tab-resolved">
                Resolved
              </TabsTrigger>{" "}
            </TabsList>{" "}
          </Tabs>{" "}
          {isLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div
              className="flex items-center justify-center gap-2 py-8 text-destructive"
              data-testid="error-tickets"
            >
              {" "}
              <AlertTriangle className="h-5 w-5 shrink-0" />{" "}
              <span className="text-sm">
                Failed to load support tickets. Please try again.
              </span>{" "}
            </div>
          ) : filteredTickets.length > 0 ? (
            <div className="space-y-3">
              {" "}
              {filteredTickets.map((ticket) => {
                const slaIndicator = getSlaIndicator(
                  ticket.slaResponseDeadline,
                  ticket.slaBreached,
                );
                return (
                  <div
                    key={ticket.id}
                    className="p-4 rounded-md border hover-elevate cursor-pointer"
                    onClick={() => setSelectedTicketId(ticket.id)}
                    data-testid={`ticket-row-${ticket.id}`}
                  >
                    {" "}
                    <div className="flex items-start justify-between gap-4">
                      {" "}
                      <div className="flex-1 min-w-0 space-y-1">
                        {" "}
                        <div className="flex items-center gap-2 flex-wrap">
                          {" "}
                          <span className="font-mono text-xs text-muted-foreground">
                            {" "}
                            {ticket.ticketNumber}
                          </span>{" "}
                          <Badge
                            variant={getSupportTicketStatusBadgeVariant(
                              (ticket.status as SupportTicketStatus) || "open",
                            )}
                          >
                            {" "}
                            {getSupportTicketStatusLabel(
                              (ticket.status as SupportTicketStatus) || "open",
                            )}
                          </Badge>{" "}
                          <Badge
                            variant={getSupportTicketPriorityBadgeVariant(
                              (ticket.priority as SupportTicketPriority) || "medium",
                            )}
                          >
                            {" "}
                            {getSupportTicketPriorityLabel(
                              (ticket.priority as SupportTicketPriority) || "medium",
                            )}
                          </Badge>{" "}
                          {ticket.slaResponseDeadline && (
                            <Badge
                              variant="outline"
                              className={`${slaIndicator.badgeColor} border-0`}
                            >
                              {" "}
                              <Timer className="h-3 w-3 mr-1" /> {slaIndicator.label}
                            </Badge>
                          )}
                        </div>{" "}
                        <h4 className="font-medium truncate">{ticket.subject}</h4>{" "}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          {" "}
                          <Building2 className="h-3.5 w-3.5" />{" "}
                          <span data-testid={`ticket-org-${ticket.id}`}>
                            {" "}
                            {ticket.orgName || "Unknown Organization"}
                          </span>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {" "}
                          {ticket.description}
                        </p>{" "}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {" "}
                          <span>
                            {" "}
                            {ticket.createdAt
                              ? formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })
                              : "-"}
                          </span>{" "}
                          <span>
                            {categoryConfig[ticket.category]?.label || ticket.category}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <Ticket className="h-12 w-12 mx-auto mb-3 opacity-50" /> <p>No tickets found</p>{" "}
              <p className="text-sm mt-1">
                {" "}
                {statusFilter !== "all" || priorityFilter !== "all" || clientFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Your clients haven't submitted any support tickets yet"}
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
