import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Send,
  AlertTriangle,
  Timer,
  Search,
  ChevronDown,
  User,
  Building2,
  ArrowUp,
  Lock,
  MoreHorizontal,
  Users,
  Inbox,
  History,
  ArrowRight,
} from "lucide-react";
import { format, formatDistanceToNow, differenceInHours } from "date-fns";
import type {
  SupportTicket,
  TicketComment,
  User as UserType,
  TicketStatusHistory,
} from "@shared/schema";
import {
  type TicketStatus,
  type TicketPriority,
  getTicketBadgeVariant,
  getTicketPriorityBadgeVariant,
  getTicketLabel,
  getTicketPriorityLabel,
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

// Priority sort order for ticket list sorting
const prioritySortOrder: Record<string, number> = {
  critical: 0,
  urgent: 1,
  high: 2,
  medium: 3,
  low: 4,
};

// Status list for dropdowns
const ticketStatuses: TicketStatus[] = [
  "open",
  "in_progress",
  "waiting_customer",
  "waiting_vendor",
  "escalated",
  "resolved",
  "closed",
  "reopened",
];
const ticketPriorities: TicketPriority[] = ["critical", "urgent", "high", "medium", "low"];

function getSlaIndicator(
  deadline: Date | null,
  breached: boolean | null,
): { color: string; badgeClass: string; label: string } {
  if (breached) {
    return {
      color: "text-red-600 dark:text-red-400",
      badgeClass: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      label: "SLA Breached",
    };
  }
  if (!deadline) {
    return {
      color: "text-muted-foreground",
      badgeClass: "bg-muted text-muted-foreground",
      label: "No SLA",
    };
  }

  const hoursRemaining = differenceInHours(new Date(deadline), new Date());

  if (hoursRemaining < 0) {
    return {
      color: "text-red-600 dark:text-red-400",
      badgeClass: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      label: "SLA Breached",
    };
  }
  if (hoursRemaining < 8) {
    return {
      color: "text-red-600 dark:text-red-400",
      badgeClass: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      label: `${hoursRemaining}h remaining`,
    };
  }
  if (hoursRemaining < 24) {
    return {
      color: "text-amber-600 dark:text-amber-400",
      badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
      label: `${hoursRemaining}h remaining`,
    };
  }
  return {
    color: "text-green-600 dark:text-green-400",
    badgeClass: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    label: `${hoursRemaining}h remaining`,
  };
}

interface TicketWithComments extends SupportTicket {
  comments?: TicketComment[];
}

interface TicketStats {
  open: number;
  pendingResponse: number;
  resolved: number;
  slaAtRisk: number;
  urgentCritical?: number;
  avgResponseTimeHours?: number;
}

interface TicketStatusHistoryWithUser extends TicketStatusHistory {
  changedByUser?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  } | null;
}

export default function HalogateAdminHelpdesk() {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");
  const { toast } = useToast();

  const {
    data: tickets,
    isLoading,
    isError: ticketsError,
  } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support/tickets"],
  });

  const { data: ticketStats, isError: statsError } = useQuery<TicketStats>({
    queryKey: ["/api/support/tickets/stats"],
  });

  const { data: selectedTicket, isLoading: isLoadingTicket } = useQuery<TicketWithComments>({
    queryKey: ["/api/support/tickets", selectedTicketId],
    enabled: !!selectedTicketId,
  });

  const { data: staffMembers } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  const {
    data: ticketHistory,
    isLoading: isLoadingHistory,
    isError: historyError,
  } = useQuery<TicketStatusHistoryWithUser[]>({
    queryKey: ["/api/support/tickets", selectedTicketId, "history"],
    enabled: !!selectedTicketId,
  });

  const updateTicketMutation = useMutation({
    mutationFn: async ({
      ticketId,
      updates,
    }: {
      ticketId: string;
      updates: Partial<SupportTicket>;
    }) => {
      return apiRequest("PATCH", `/api/support/tickets/${ticketId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets", selectedTicketId] });
      queryClient.invalidateQueries({
        queryKey: ["/api/support/tickets", selectedTicketId, "history"],
      });
      toast({
        title: "Ticket Updated",
        description: "The ticket updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update ticket.",
        variant: "destructive",
      });
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({
      ticketId,
      content,
      isInternal,
    }: {
      ticketId: string;
      content: string;
      isInternal: boolean;
    }) => {
      return apiRequest("POST", `/api/support/tickets/${ticketId}/comments`, {
        content,
        isInternal,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets", selectedTicketId] });
      setNewComment("");
      setIsInternalNote(false);
      toast({
        title: isInternalNote ? "Internal Note Added" : "Reply Sent",
        description: isInternalNote
          ? "Your internal note has been added."
          : "Your reply has been sent to the customer.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add comment.",
        variant: "destructive",
      });
    },
  });

  const handleAddComment = () => {
    if (!selectedTicketId || !newComment.trim()) return;
    addCommentMutation.mutate({
      ticketId: selectedTicketId,
      content: newComment,
      isInternal: isInternalNote,
    });
  };

  const handleStatusChange = (ticketId: string, newStatus: string) => {
    updateTicketMutation.mutate({
      ticketId,
      updates: { status: newStatus as SupportTicket["status"] },
    });
  };

  const handlePriorityChange = (ticketId: string, newPriority: string) => {
    updateTicketMutation.mutate({
      ticketId,
      updates: { priority: newPriority as SupportTicket["priority"] },
    });
  };

  const handleAssigneeChange = (ticketId: string, assignedToUserId: string | null) => {
    updateTicketMutation.mutate({ ticketId, updates: { assignedToUserId } });
  };

  const handleEscalate = (ticketId: string) => {
    updateTicketMutation.mutate({ ticketId, updates: { status: "escalated" } });
  };

  const filteredAndSortedTickets = useMemo(() => {
    if (!tickets) return [];

    const filtered = tickets.filter((ticket) => {
      if (statusFilter !== "all" && ticket.status !== statusFilter) return false;
      if (priorityFilter !== "all" && ticket.priority !== priorityFilter) return false;
      if (categoryFilter !== "all" && ticket.category !== categoryFilter) return false;
      if (assigneeFilter !== "all") {
        if (assigneeFilter === "unassigned" && ticket.assignedToUserId) return false;
        if (assigneeFilter !== "unassigned" && ticket.assignedToUserId !== assigneeFilter)
          return false;
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          ticket.ticketNumber.toLowerCase().includes(query) ||
          ticket.subject.toLowerCase().includes(query)
        );
      }
      return true;
    });

    filtered.sort((a, b) => {
      const priorityA = prioritySortOrder[a.priority || "medium"] ?? 3;
      const priorityB = prioritySortOrder[b.priority || "medium"] ?? 3;
      if (priorityA !== priorityB) return priorityA - priorityB;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    return filtered;
  }, [tickets, statusFilter, priorityFilter, categoryFilter, assigneeFilter, searchQuery]);

  const openTicketsCount =
    tickets?.filter((t) =>
      [
        "open",
        "in_progress",
        "pending_customer",
        "waiting_customer",
        "escalated",
        "reopened",
      ].includes(t.status || ""),
    ).length || 0;

  const urgentCriticalCount =
    tickets?.filter(
      (t) =>
        ["urgent", "critical"].includes(t.priority || "") &&
        !["resolved", "closed"].includes(t.status || ""),
    ).length || 0;

  const slaAtRiskCount =
    tickets?.filter((t) => {
      if (["resolved", "closed"].includes(t.status || "")) return false;
      if (t.slaBreached) return true;
      if (!t.slaResponseDeadline) return false;
      return differenceInHours(new Date(t.slaResponseDeadline), new Date()) < 8;
    }).length || 0;

  const avgResponseTime = useMemo(() => {
    if (!tickets || tickets.length === 0) return null;
    const ticketsWithResponse = tickets.filter((t) => t.firstResponseAt && t.createdAt);
    if (ticketsWithResponse.length === 0) return null;
    const totalHours = ticketsWithResponse.reduce((sum, t) => {
      const created = new Date(t.createdAt!);
      const responded = new Date(t.firstResponseAt!);
      return sum + differenceInHours(responded, created);
    }, 0);
    return Math.round(totalHours / ticketsWithResponse.length);
  }, [tickets]);

  const staffList =
    staffMembers?.filter((u) => u.role === "halogate_admin" || u.role === "halogate_support") || [];

  return (
    <div className="space-y-6" data-testid="halogate-admin-helpdesk">
      {" "}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-helpdesk-title">
            Helpdesk Dashboard
          </h1>{" "}
          <p className="text-muted-foreground">Manage all support tickets across tenants</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <Card data-testid="card-stat-open">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Open</CardTitle>{" "}
            <Inbox className="h-4 w-4 text-blue-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-open-count">
                {openTicketsCount}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-urgent">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Urgent/Critical</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-urgent-count">
                {urgentCriticalCount}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-sla">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">SLA At Risk</CardTitle>{" "}
            <Timer className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-sla-count">
                {slaAtRiskCount}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stat-response-time">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>{" "}
            <Clock className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-response-time">
                {" "}
                {avgResponseTime !== null ? `${avgResponseTime}h` : "-"}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-filters">
        {" "}
        <CardContent className="pt-6">
          {" "}
          <div className="flex flex-wrap gap-3">
            {" "}
            <div className="relative flex-1 min-w-[200px]">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search by ticket # or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-tickets"
              />{" "}
            </div>{" "}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              {" "}
              <SelectTrigger className="w-[150px]" data-testid="select-filter-status">
                {" "}
                <SelectValue placeholder="Status" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Status</SelectItem>{" "}
                {ticketStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {getTicketLabel(status)}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              {" "}
              <SelectTrigger className="w-[150px]" data-testid="select-filter-priority">
                {" "}
                <SelectValue placeholder="Priority" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Priority</SelectItem>{" "}
                {ticketPriorities.map((priority) => (
                  <SelectItem key={priority} value={priority}>
                    {getTicketPriorityLabel(priority)}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              {" "}
              <SelectTrigger className="w-[170px]" data-testid="select-filter-category">
                {" "}
                <SelectValue placeholder="Category" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Categories</SelectItem>{" "}
                {Object.entries(categoryConfig).map(([key, { label }]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
              {" "}
              <SelectTrigger className="w-[150px]" data-testid="select-filter-assignee">
                {" "}
                <SelectValue placeholder="Assignee" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Assignees</SelectItem>{" "}
                <SelectItem value="unassigned">Unassigned</SelectItem>{" "}
                {staffList.map((staff) => (
                  <SelectItem key={staff.id} value={staff.id}>
                    {" "}
                    {staff.firstName || staff.email || staff.id}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-tickets-list">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Support Tickets</CardTitle>{" "}
          <CardDescription>
            {" "}
            {filteredAndSortedTickets.length} ticket
            {filteredAndSortedTickets.length !== 1 ? "s" : ""} found
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : ticketsError ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <AlertTriangle className="h-10 w-10 mx-auto mb-3 text-amber-500" />{" "}
              <p className="text-lg font-medium">Failed to load tickets</p>{" "}
              <p className="text-sm">Please refresh the page to try again</p>{" "}
            </div>
          ) : filteredAndSortedTickets.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <Ticket className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
              <p className="text-lg font-medium">No tickets found</p>{" "}
              <p className="text-sm">Try adjusting your filters</p>{" "}
            </div>
          ) : (
            <div className="space-y-2">
              {" "}
              {filteredAndSortedTickets.map((ticket) => {
                const slaInfo = getSlaIndicator(ticket.slaResponseDeadline, ticket.slaBreached);
                const assignee = staffList.find((s) => s.id === ticket.assignedToUserId);

                return (
                  <div
                    key={ticket.id}
                    className="flex items-center gap-4 p-4 rounded-md border hover-elevate cursor-pointer"
                    onClick={() => setSelectedTicketId(ticket.id)}
                    data-testid={`ticket-row-${ticket.id}`}
                  >
                    {" "}
                    <div className="flex-1 min-w-0">
                      {" "}
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {" "}
                        <span
                          className="font-mono text-sm text-muted-foreground"
                          data-testid={`ticket-number-${ticket.id}`}
                        >
                          {" "}
                          {ticket.ticketNumber}
                        </span>{" "}
                        <Badge
                          variant={getTicketPriorityBadgeVariant(
                            (ticket.priority as TicketPriority) || "medium",
                          )}
                        >
                          {" "}
                          {getTicketPriorityLabel((ticket.priority as TicketPriority) || "medium")}
                        </Badge>{" "}
                        <Badge
                          variant={getTicketBadgeVariant((ticket.status as TicketStatus) || "open")}
                        >
                          {" "}
                          {getTicketLabel((ticket.status as TicketStatus) || "open")}
                        </Badge>{" "}
                        {ticket.slaResponseDeadline &&
                          !["resolved", "closed"].includes(ticket.status || "") && (
                            <Badge variant="outline" className={`${slaInfo.badgeClass} border-0`}>
                              {" "}
                              <Timer className="h-3 w-3 mr-1" /> {slaInfo.label}
                            </Badge>
                          )}
                      </div>{" "}
                      <p
                        className="font-medium truncate"
                        data-testid={`ticket-subject-${ticket.id}`}
                      >
                        {ticket.subject}
                      </p>{" "}
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1 flex-wrap">
                        {" "}
                        <span className="flex items-center gap-1">
                          {" "}
                          <Building2 className="h-3 w-3" /> {ticket.orgProfileId || "Unknown Org"}
                        </span>{" "}
                        <span className="flex items-center gap-1">
                          {" "}
                          <Clock className="h-3 w-3" />{" "}
                          {ticket.createdAt
                            ? formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })
                            : "-"}
                        </span>{" "}
                        {assignee && (
                          <span className="flex items-center gap-1">
                            {" "}
                            <User className="h-3 w-3" />{" "}
                            {assignee.firstName || assignee.email || "Assigned"}
                          </span>
                        )}
                      </div>{" "}
                    </div>{" "}
                    <div
                      className="flex items-center gap-2 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {" "}
                      <Select
                        value={ticket.status || "open"}
                        onValueChange={(value) => handleStatusChange(ticket.id, value)}
                      >
                        {" "}
                        <SelectTrigger
                          className="w-[140px]"
                          data-testid={`select-status-${ticket.id}`}
                        >
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {ticketStatuses.map((status) => (
                            <SelectItem key={status} value={status}>
                              {getTicketLabel(status)}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <Select
                        value={ticket.assignedToUserId || "unassigned"}
                        onValueChange={(value) =>
                          handleAssigneeChange(ticket.id, value === "unassigned" ? null : value)
                        }
                      >
                        {" "}
                        <SelectTrigger
                          className="w-[130px]"
                          data-testid={`select-assign-${ticket.id}`}
                        >
                          {" "}
                          <SelectValue placeholder="Assign" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="unassigned">Unassigned</SelectItem>{" "}
                          {staffList.map((staff) => (
                            <SelectItem key={staff.id} value={staff.id}>
                              {" "}
                              {staff.firstName || staff.email || staff.id}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <DropdownMenu>
                        {" "}
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Ticket actions"
                            data-testid={`button-actions-${ticket.id}`}
                          >
                            {" "}
                            <MoreHorizontal className="h-4 w-4" />{" "}
                          </Button>
                        </DropdownMenuTrigger>{" "}
                        <DropdownMenuContent align="end">
                          {" "}
                          <DropdownMenuItem
                            onClick={() => setSelectedTicketId(ticket.id)}
                            data-testid={`action-view-${ticket.id}`}
                          >
                            {" "}
                            <MessageSquare className="h-4 w-4 mr-2" /> View Details
                          </DropdownMenuItem>{" "}
                          <DropdownMenuSeparator />{" "}
                          <DropdownMenuItem
                            onClick={() => handleEscalate(ticket.id)}
                            data-testid={`action-escalate-${ticket.id}`}
                          >
                            {" "}
                            <ArrowUp className="h-4 w-4 mr-2" /> Escalate
                          </DropdownMenuItem>{" "}
                          <DropdownMenuSeparator />{" "}
                          {ticketPriorities.map((priority) => (
                            <DropdownMenuItem
                              key={priority}
                              onClick={() => handlePriorityChange(ticket.id, priority)}
                              data-testid={`action-priority-${priority}-${ticket.id}`}
                            >
                              {" "}
                              Set {getTicketPriorityLabel(priority)} Priority
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>{" "}
                      </DropdownMenu>{" "}
                    </div>{" "}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={!!selectedTicketId} onOpenChange={(open) => !open && setSelectedTicketId(null)}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2 flex-wrap">
              {" "}
              {selectedTicket?.ticketNumber}
              {selectedTicket && (
                <>
                  {" "}
                  <Badge
                    variant={getTicketPriorityBadgeVariant(
                      (selectedTicket.priority as TicketPriority) || "medium",
                    )}
                  >
                    {" "}
                    {getTicketPriorityLabel(
                      (selectedTicket.priority as TicketPriority) || "medium",
                    )}
                  </Badge>{" "}
                  <Badge
                    variant={getTicketBadgeVariant(
                      (selectedTicket.status as TicketStatus) || "open",
                    )}
                  >
                    {" "}
                    {getTicketLabel((selectedTicket.status as TicketStatus) || "open")}
                  </Badge>{" "}
                </>
              )}
            </DialogTitle>{" "}
            <DialogDescription> {selectedTicket?.subject}</DialogDescription>{" "}
          </DialogHeader>{" "}
          {isLoadingTicket ? (
            <div className="space-y-4 py-4">
              {" "}
              <Skeleton className="h-24" /> <Skeleton className="h-48" />{" "}
            </div>
          ) : selectedTicket ? (
            <div className="flex-1 overflow-hidden flex flex-col gap-4">
              {" "}
              <div className="grid gap-4 md:grid-cols-3 text-sm">
                {" "}
                <div>
                  {" "}
                  <span className="text-muted-foreground">Category:</span>{" "}
                  <span className="ml-2 font-medium" data-testid="detail-category">
                    {" "}
                    {categoryConfig[selectedTicket.category]?.label || selectedTicket.category}
                  </span>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <span className="text-muted-foreground">Created:</span>{" "}
                  <span className="ml-2 font-medium" data-testid="detail-created">
                    {" "}
                    {selectedTicket.createdAt
                      ? format(new Date(selectedTicket.createdAt), "MMM d, yyyy h:mm a")
                      : "-"}
                  </span>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <span className="text-muted-foreground">SLA:</span>{" "}
                  <span
                    className={`ml-2 font-medium ${getSlaIndicator(selectedTicket.slaResponseDeadline, selectedTicket.slaBreached).color}`}
                    data-testid="detail-sla"
                  >
                    {" "}
                    {
                      getSlaIndicator(
                        selectedTicket.slaResponseDeadline,
                        selectedTicket.slaBreached,
                      ).label
                    }
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex gap-2 flex-wrap">
                {" "}
                <Select
                  value={selectedTicket.status || "open"}
                  onValueChange={(value) => handleStatusChange(selectedTicket.id, value)}
                >
                  {" "}
                  <SelectTrigger className="w-[140px]" data-testid="detail-select-status">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    {ticketStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {getTicketLabel(status)}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select
                  value={selectedTicket.priority || "medium"}
                  onValueChange={(value) => handlePriorityChange(selectedTicket.id, value)}
                >
                  {" "}
                  <SelectTrigger className="w-[130px]" data-testid="detail-select-priority">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    {ticketPriorities.map((priority) => (
                      <SelectItem key={priority} value={priority}>
                        {getTicketPriorityLabel(priority)}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select
                  value={selectedTicket.assignedToUserId || "unassigned"}
                  onValueChange={(value) =>
                    handleAssigneeChange(selectedTicket.id, value === "unassigned" ? null : value)
                  }
                >
                  {" "}
                  <SelectTrigger className="w-[150px]" data-testid="detail-select-assignee">
                    {" "}
                    <SelectValue placeholder="Assign" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="unassigned">Unassigned</SelectItem>{" "}
                    {staffList.map((staff) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {" "}
                        {staff.firstName || staff.email || staff.id}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <Button
                  variant="outline"
                  onClick={() => handleEscalate(selectedTicket.id)}
                  data-testid="detail-button-escalate"
                >
                  {" "}
                  <ArrowUp className="h-4 w-4 mr-2" /> Escalate
                </Button>{" "}
              </div>{" "}
              <Separator />{" "}
              <div>
                {" "}
                <h4 className="font-medium mb-2">Description</h4>{" "}
                <p
                  className="text-sm text-muted-foreground whitespace-pre-wrap"
                  data-testid="detail-description"
                >
                  {" "}
                  {selectedTicket.description}
                </p>{" "}
              </div>{" "}
              <Separator />{" "}
              <Tabs
                defaultValue="conversation"
                className="flex-1 overflow-hidden flex flex-col"
                data-testid="ticket-detail-tabs"
              >
                {" "}
                <TabsList className="w-full justify-start" data-testid="tabs-list">
                  {" "}
                  <TabsTrigger
                    value="conversation"
                    className="flex items-center gap-2"
                    data-testid="tab-conversation"
                  >
                    {" "}
                    <MessageSquare className="h-4 w-4" /> Conversation
                  </TabsTrigger>{" "}
                  <TabsTrigger
                    value="activity"
                    className="flex items-center gap-2"
                    data-testid="tab-activity"
                  >
                    {" "}
                    <History className="h-4 w-4" /> Activity
                  </TabsTrigger>{" "}
                </TabsList>{" "}
                <TabsContent
                  value="conversation"
                  className="flex-1 overflow-hidden flex flex-col mt-2"
                  data-testid="tabcontent-conversation"
                >
                  {" "}
                  <ScrollArea className="flex-1 min-h-[150px] max-h-[250px] pr-4">
                    {" "}
                    {selectedTicket.comments && selectedTicket.comments.length > 0 ? (
                      <div className="space-y-3">
                        {" "}
                        {selectedTicket.comments.map((comment) => (
                          <div
                            key={comment.id}
                            className={`p-3 rounded-md ${
                              comment.isInternal
                                ? "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800"
                                : comment.authorRole === "customer" ||
                                    comment.authorRole === "reseller"
                                  ? "bg-muted/50"
                                  : "bg-primary/5"
                            }`}
                            data-testid={`comment-${comment.id}`}
                          >
                            {" "}
                            <div className="flex items-center justify-between gap-2 mb-1">
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <span className="font-medium text-sm">
                                  {comment.authorName || "Support Team"}
                                </span>{" "}
                                {comment.isInternal && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0"
                                  >
                                    {" "}
                                    <Lock className="h-3 w-3 mr-1" /> Internal
                                  </Badge>
                                )}
                              </div>{" "}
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
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        {" "}
                        No comments yet.
                      </p>
                    )}
                  </ScrollArea>{" "}
                </TabsContent>{" "}
                <TabsContent
                  value="activity"
                  className="flex-1 overflow-hidden flex flex-col mt-2"
                  data-testid="tabcontent-activity"
                >
                  {" "}
                  <ScrollArea className="flex-1 min-h-[150px] max-h-[250px] pr-4">
                    {" "}
                    {isLoadingHistory ? (
                      <div className="space-y-3">
                        {" "}
                        <Skeleton className="h-16" /> <Skeleton className="h-16" />{" "}
                        <Skeleton className="h-16" />{" "}
                      </div>
                    ) : ticketHistory && ticketHistory.length > 0 ? (
                      <div className="space-y-3" data-testid="activity-timeline">
                        {" "}
                        {ticketHistory.map((entry) => (
                          <div
                            key={entry.id}
                            className="p-3 rounded-md bg-muted/50 border-l-2 border-primary/50"
                            data-testid={`activity-${entry.id}`}
                          >
                            {" "}
                            <div className="flex items-center justify-between gap-2 mb-1">
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <History className="h-4 w-4 text-muted-foreground" />{" "}
                                <span
                                  className="font-medium text-sm"
                                  data-testid={`activity-user-${entry.id}`}
                                >
                                  {" "}
                                  {entry.changedByUser
                                    ? `${entry.changedByUser.firstName || ""} ${entry.changedByUser.lastName || ""}`.trim() ||
                                      entry.changedByUser.email ||
                                      "Unknown"
                                    : "System"}
                                </span>{" "}
                              </div>{" "}
                              <span
                                className="text-xs text-muted-foreground"
                                data-testid={`activity-time-${entry.id}`}
                              >
                                {" "}
                                {entry.createdAt
                                  ? formatDistanceToNow(new Date(entry.createdAt), {
                                      addSuffix: true,
                                    })
                                  : "-"}
                              </span>{" "}
                            </div>{" "}
                            <div
                              className="flex items-center gap-2 text-sm"
                              data-testid={`activity-description-${entry.id}`}
                            >
                              {" "}
                              <span>Changed status from</span>{" "}
                              <Badge
                                variant={
                                  entry.previousStatus
                                    ? getTicketBadgeVariant(entry.previousStatus as TicketStatus)
                                    : "secondary"
                                }
                              >
                                {" "}
                                {entry.previousStatus
                                  ? getTicketLabel(entry.previousStatus as TicketStatus)
                                  : "Unknown"}
                              </Badge>{" "}
                              <ArrowRight className="h-3 w-3 text-muted-foreground" />{" "}
                              <Badge
                                variant={
                                  entry.newStatus
                                    ? getTicketBadgeVariant(entry.newStatus as TicketStatus)
                                    : "secondary"
                                }
                              >
                                {" "}
                                {entry.newStatus
                                  ? getTicketLabel(entry.newStatus as TicketStatus)
                                  : "Unknown"}
                              </Badge>{" "}
                            </div>{" "}
                            {entry.changeReason && (
                              <p
                                className="text-xs text-muted-foreground mt-1 italic"
                                data-testid={`activity-reason-${entry.id}`}
                              >
                                {" "}
                                Note: {entry.changeReason}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p
                        className="text-sm text-muted-foreground text-center py-4"
                        data-testid="activity-empty"
                      >
                        {" "}
                        No status changes recorded yet.
                      </p>
                    )}
                  </ScrollArea>{" "}
                </TabsContent>{" "}
              </Tabs>{" "}
              {selectedTicket.status !== "closed" && (
                <div className="space-y-3 pt-2 border-t">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Button
                      variant={isInternalNote ? "default" : "outline"}
                      size="sm"
                      onClick={() => setIsInternalNote(!isInternalNote)}
                      data-testid="button-toggle-internal"
                    >
                      {" "}
                      <Lock className="h-3 w-3 mr-1" />{" "}
                      {isInternalNote ? "Internal Note" : "Customer Reply"}
                    </Button>{" "}
                    {isInternalNote && (
                      <span className="text-xs text-muted-foreground">
                        {" "}
                        This note will only be visible to staff
                      </span>
                    )}
                  </div>{" "}
                  <div className="flex gap-2">
                    {" "}
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder={
                        isInternalNote
                          ? "Add an internal note..."
                          : "Type your reply to the customer..."
                      }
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
                  </div>{" "}
                </div>
              )}
            </div>
          ) : null}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
