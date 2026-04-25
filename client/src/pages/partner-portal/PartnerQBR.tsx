import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Calendar,
  Clock,
  Users,
  Video,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ExternalLink,
  ChevronRight,
  CalendarDays,
  ListChecks,
  Crown,
  ArrowUpRight,
  LayoutTemplate,
} from "lucide-react";
import QBRTemplateBuilder from "@/components/partner/QBRTemplateBuilder";
import { format, isPast, isFuture, isToday } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { QbrSession } from "@shared/schema";

interface ApiQbrSession {
  id: string;
  partnerId: string;
  partnerCode: string;
  scheduledDate: string;
  duration: number;
  timezone: string;
  assignedManager: string | null;
  partnerAttendees: string[] | null;
  halogateAttendees: string[] | null;
  meetingLink: string | null;
  agenda: string | null;
  status: "scheduled" | "confirmed" | "completed" | "cancelled" | "rescheduled";
  confirmedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  actionItems: string[] | null;
  nextQbrDate: string | null;
  quarter: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

interface PartnerInfo {
  id: string;
  partnerId: string;
  partnerCode: string;
  tier: string;
}

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  confirmed: "bg-green-500/20 text-green-600 dark:text-green-400",
  completed: "bg-slate-500/20 text-slate-600 dark:text-slate-400",
  cancelled: "bg-red-500/20 text-red-600 dark:text-red-400",
  rescheduled: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
};

const statusLabels: Record<string, string> = {
  scheduled: "Scheduled",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  rescheduled: "Rescheduled",
};

function formatQuarter(quarter: number, year: number): string {
  return `Q${quarter} ${year}`;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export default function PartnerQBR({ partnerInfo }: { partnerInfo: PartnerInfo | undefined }) {
  const [activeTab, setActiveTab] = useState<string>("sessions");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedSession, setSelectedSession] = useState<ApiQbrSession | null>(null);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [requestNotes, setRequestNotes] = useState("");
  const { toast } = useToast();

  const isGoldOrHigher =
    partnerInfo?.tier?.toLowerCase() === "gold" || partnerInfo?.tier?.toLowerCase() === "platinum";

  const {
    data: apiSessions,
    isLoading,
    isError,
    error,
  } = useQuery<ApiQbrSession[]>({
    queryKey: ["/api/partner/qbr-sessions", partnerInfo?.partnerId],
    enabled: !!partnerInfo?.partnerId && isGoldOrHigher,
  });

  const requestQbrMutation = useMutation({
    mutationFn: async (notes: string) => {
      if (!isGoldOrHigher) {
        throw new Error("QBR sessions are only available for Gold and Platinum tier partners");
      }
      const { apiRequest } = await import("@/lib/queryClient");
      const now = new Date();
      const quarter = Math.ceil((now.getMonth() + 1) / 3);
      const res = await apiRequest("POST", "/api/partner/qbr-sessions", {
        partnerId: partnerInfo?.partnerId,
        partnerCode: partnerInfo?.partnerCode,
        scheduledDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        duration: 60,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        agenda: notes || null,
        quarter,
        year: now.getFullYear(),
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "QBR Request Submitted",
        description: "Your QBR request submitted",
      });
      setRequestDialogOpen(false);
      setRequestNotes("");
      queryClient.invalidateQueries({ queryKey: ["/api/partner/qbr-sessions"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Request Failed",
        description: error.message || "Unable to submit QBR request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const confirmAttendanceMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      if (!isGoldOrHigher) {
        throw new Error("QBR sessions are only available for Gold and Platinum tier partners");
      }
      const { apiRequest } = await import("@/lib/queryClient");
      const res = await apiRequest("PATCH", `/api/partner/qbr-sessions/${sessionId}`, {
        status: "confirmed",
        confirmedAt: new Date().toISOString(),
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Attendance Confirmed",
        description: "Your attendance has been confirmed for this QBR",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/partner/qbr-sessions"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Confirmation Failed",
        description: error.message || "Unable to confirm attendance. Please try again.",
        variant: "destructive",
      });
    },
  });

  const sessions = apiSessions || [];

  const upcomingSessions = sessions.filter(
    (s) => isFuture(new Date(s.scheduledDate)) && s.status !== "cancelled",
  );
  const pastSessions = sessions.filter(
    (s) => isPast(new Date(s.scheduledDate)) || s.status === "completed",
  );
  const nextSession = upcomingSessions[0];

  const filteredSessions = sessions.filter((s) => {
    if (statusFilter !== "all" && s.status !== statusFilter) return false;
    return true;
  });

  if (!isGoldOrHigher && partnerInfo) {
    return (
      <div className="space-y-6">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-qbr-title">
            {" "}
            Quarterly Business Reviews
          </h1>{" "}
          <p className="text-muted-foreground">
            Strategic reviews with your dedicated partner
          </p>{" "}
        </div>{" "}
        <Card data-testid="card-tier-upgrade">
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
            {" "}
            <div className="p-4 rounded-full bg-amber-500/10">
              {" "}
              <Crown className="h-12 w-12 text-amber-500" />{" "}
            </div>{" "}
            <h2 className="text-xl font-semibold text-center">
              {" "}
              Quarterly Business Reviews Available for Gold+ Partners
            </h2>{" "}
            <p className="text-muted-foreground text-center max-w-md">
              QBR sessions provide strategic alignment, performance
            </p>{" "}
            <div className="flex items-center gap-4 mt-4">
              {" "}
              <Badge className="bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 text-lg px-4 py-2">
                {" "}
                Current: {partnerInfo?.tier || "Registered"}
              </Badge>{" "}
              <ArrowUpRight className="h-5 w-5 text-muted-foreground" />{" "}
              <Badge className="bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 text-lg px-4 py-2">
                {" "}
                Required: Gold
              </Badge>{" "}
            </div>{" "}
            <Button className="mt-4" asChild data-testid="button-view-tier-progress">
              <Link href="/partners/tier">
                {" "}
                <Crown className="h-4 w-4 mr-2" /> View Tier Progress
              </Link>
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        {" "}
        <AlertTriangle className="h-12 w-12 text-destructive" />{" "}
        <h2 className="text-xl font-semibold">Unable to load QBR sessions</h2>{" "}
        <p className="text-muted-foreground text-center max-w-md">
          Please ensure you are logged in as a
        </p>{" "}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-qbr-title">
            {" "}
            Quarterly Business Reviews
          </h1>{" "}
          <p className="text-muted-foreground">
            Strategic reviews with your dedicated partner
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList className="mb-4">
          {" "}
          <TabsTrigger value="sessions" data-testid="tab-qbr-sessions">
            {" "}
            <CalendarDays className="h-4 w-4 mr-2" /> QBR Sessions
          </TabsTrigger>{" "}
          <TabsTrigger value="templates" data-testid="tab-qbr-templates">
            {" "}
            <LayoutTemplate className="h-4 w-4 mr-2" /> Report Templates
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="sessions" className="space-y-6">
          {" "}
          <div className="flex justify-end">
            {" "}
            <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-request-qbr">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Request QBR Session
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Request QBR Session</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Submit a request for an upcoming Quarterly Business Review. Your partner manager
                    will reach out to schedule.
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="notes">Topics or Notes (Optional)</Label>{" "}
                    <Textarea
                      id="notes"
                      placeholder="Any specific topics you'd like to discuss..."
                      value={requestNotes}
                      onChange={(e) => setRequestNotes(e.target.value)}
                      data-testid="input-request-notes"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button variant="outline" onClick={() => setRequestDialogOpen(false)}>
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={() => requestQbrMutation.mutate(requestNotes)}
                    disabled={requestQbrMutation.isPending}
                    data-testid="button-submit-request"
                  >
                    {" "}
                    {requestQbrMutation.isPending ? "Submitting..." : "Submit Request"}
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {" "}
            <Card data-testid="card-upcoming-count">
              {" "}
              <CardContent className="p-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    {" "}
                    <CalendarDays className="h-5 w-5 text-blue-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-upcoming-count">
                      {" "}
                      {upcomingSessions.length}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Upcoming Sessions</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-completed-count">
              {" "}
              <CardContent className="p-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-green-500/10">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-green-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-completed-count">
                      {" "}
                      {pastSessions.filter((s) => s.status === "completed").length}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Completed This Year</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-action-items">
              {" "}
              <CardContent className="p-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-amber-500/10">
                    {" "}
                    <ListChecks className="h-5 w-5 text-amber-500" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-action-items-count">
                      {" "}
                      {pastSessions.reduce((sum, s) => sum + (s.actionItems?.length || 0), 0)}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Total Action Items</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          {nextSession && (
            <Card data-testid="card-next-session">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Calendar className="h-5 w-5 text-primary" /> Next QBR Session
                </CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {formatQuarter(nextSession.quarter, nextSession.year)}
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {" "}
                  <div className="p-4 rounded-lg bg-muted/50">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Calendar className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm text-muted-foreground">Date & Time</span>{" "}
                    </div>{" "}
                    <p className="font-medium" data-testid="text-next-date">
                      {" "}
                      {format(new Date(nextSession.scheduledDate), "EEEE, MMMM d, yyyy")}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      {format(new Date(nextSession.scheduledDate), "h:mm a")} (
                      {nextSession.timezone})
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-muted/50">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm text-muted-foreground">Duration</span>{" "}
                    </div>{" "}
                    <p className="font-medium" data-testid="text-next-duration">
                      {" "}
                      {formatDuration(nextSession.duration)}
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-muted/50">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Users className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm text-muted-foreground">Attendees</span>{" "}
                    </div>{" "}
                    <p className="font-medium" data-testid="text-next-attendees">
                      {" "}
                      {(nextSession.partnerAttendees?.length || 0) +
                        (nextSession.halogateAttendees?.length || 0)}{" "}
                      participants
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-muted/50">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Video className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm text-muted-foreground">Status</span>{" "}
                    </div>{" "}
                    <Badge
                      className={statusColors[nextSession.status]}
                      data-testid="badge-next-status"
                    >
                      {" "}
                      {statusLabels[nextSession.status]}
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                {nextSession.agenda && (
                  <div className="mt-4 p-4 rounded-lg bg-muted/50">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm text-muted-foreground">Agenda</span>{" "}
                    </div>{" "}
                    <p className="text-sm whitespace-pre-wrap" data-testid="text-next-agenda">
                      {" "}
                      {nextSession.agenda}
                    </p>{" "}
                  </div>
                )}
                <div className="flex items-center gap-3 mt-4">
                  {" "}
                  {nextSession.status === "scheduled" && (
                    <Button
                      onClick={() => confirmAttendanceMutation.mutate(nextSession.id)}
                      disabled={confirmAttendanceMutation.isPending}
                      data-testid="button-confirm-attendance"
                    >
                      {" "}
                      <CheckCircle2 className="h-4 w-4 mr-2" /> Confirm Attendance
                    </Button>
                  )}
                  {nextSession.meetingLink && (
                    <Button variant="outline" asChild data-testid="button-join-meeting">
                      <a href={nextSession.meetingLink} target="_blank" rel="noopener noreferrer">
                        {" "}
                        <ExternalLink className="h-4 w-4 mr-2" /> Join Meeting
                      </a>
                    </Button>
                  )}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
          <Card data-testid="card-session-history">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
              {" "}
              <div>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <CalendarDays className="h-5 w-5 text-primary" /> QBR Session History
                </CardTitle>{" "}
                <CardDescription>All scheduled and past QBR sessions</CardDescription>{" "}
              </div>{" "}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  {" "}
                  <SelectValue placeholder="Status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Status</SelectItem>{" "}
                  <SelectItem value="scheduled">Scheduled</SelectItem>{" "}
                  <SelectItem value="confirmed">Confirmed</SelectItem>{" "}
                  <SelectItem value="completed">Completed</SelectItem>{" "}
                  <SelectItem value="cancelled">Cancelled</SelectItem>{" "}
                  <SelectItem value="rescheduled">Rescheduled</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Quarter</TableHead> <TableHead>Date</TableHead>{" "}
                    <TableHead>Duration</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Manager</TableHead> <TableHead></TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredSessions.map((session) => (
                    <TableRow key={session.id} data-testid={`row-session-${session.id}`}>
                      {" "}
                      <TableCell className="font-medium" data-testid={`text-quarter-${session.id}`}>
                        {" "}
                        {formatQuarter(session.quarter, session.year)}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-date-${session.id}`}>
                        {" "}
                        {format(new Date(session.scheduledDate), "MMM d, yyyy")}
                        <span className="text-muted-foreground ml-2">
                          {" "}
                          {format(new Date(session.scheduledDate), "h:mm a")}
                        </span>{" "}
                      </TableCell>{" "}
                      <TableCell>{formatDuration(session.duration)}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          className={statusColors[session.status]}
                          data-testid={`badge-status-${session.id}`}
                        >
                          {" "}
                          {statusLabels[session.status]}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-muted-foreground">
                        {" "}
                        {session.assignedManager || "--"}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Dialog>
                          {" "}
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedSession(session)}
                              data-testid={`button-view-details-${session.id}`}
                            >
                              {" "}
                              View Details
                              <ChevronRight className="h-4 w-4 ml-1" />{" "}
                            </Button>
                          </DialogTrigger>{" "}
                          <DialogContent className="max-w-2xl">
                            {" "}
                            <DialogHeader>
                              {" "}
                              <DialogTitle>
                                {" "}
                                {formatQuarter(session.quarter, session.year)} QBR Session
                              </DialogTitle>{" "}
                              <DialogDescription>
                                {" "}
                                {format(
                                  new Date(session.scheduledDate),
                                  "EEEE, MMMM d, yyyy 'at' h:mm a",
                                )}
                              </DialogDescription>{" "}
                            </DialogHeader>{" "}
                            <div className="space-y-4 py-4">
                              {" "}
                              <div className="grid grid-cols-2 gap-4">
                                {" "}
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground">Status</Label>{" "}
                                  <div className="mt-1">
                                    {" "}
                                    <Badge className={statusColors[session.status]}>
                                      {" "}
                                      {statusLabels[session.status]}
                                    </Badge>{" "}
                                  </div>{" "}
                                </div>{" "}
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground">Duration</Label>{" "}
                                  <p className="mt-1 font-medium">
                                    {formatDuration(session.duration)}
                                  </p>{" "}
                                </div>{" "}
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground">
                                    Partner Manager
                                  </Label>{" "}
                                  <p className="mt-1 font-medium">
                                    {session.assignedManager || "TBD"}
                                  </p>{" "}
                                </div>{" "}
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground">Timezone</Label>{" "}
                                  <p className="mt-1 font-medium">{session.timezone}</p>{" "}
                                </div>{" "}
                              </div>{" "}
                              {session.partnerAttendees && session.partnerAttendees.length > 0 && (
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground">
                                    Partner Attendees
                                  </Label>{" "}
                                  <div className="mt-1 flex flex-wrap gap-2">
                                    {" "}
                                    {session.partnerAttendees.map((attendee, i) => (
                                      <Badge key={i} variant="outline">
                                        {attendee}
                                      </Badge>
                                    ))}
                                  </div>{" "}
                                </div>
                              )}
                              {session.halogateAttendees &&
                                session.halogateAttendees.length > 0 && (
                                  <div>
                                    {" "}
                                    <Label className="text-muted-foreground">
                                      Halogate Attendees
                                    </Label>{" "}
                                    <div className="mt-1 flex flex-wrap gap-2">
                                      {" "}
                                      {session.halogateAttendees.map((attendee, i) => (
                                        <Badge key={i} variant="outline">
                                          {attendee}
                                        </Badge>
                                      ))}
                                    </div>{" "}
                                  </div>
                                )}
                              {session.agenda && (
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground">Agenda</Label>{" "}
                                  <p className="mt-1 text-sm whitespace-pre-wrap bg-muted/50 p-3 rounded-lg">
                                    {" "}
                                    {session.agenda}
                                  </p>{" "}
                                </div>
                              )}
                              {session.status === "completed" && session.notes && (
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground">
                                    Meeting Notes
                                  </Label>{" "}
                                  <p className="mt-1 text-sm whitespace-pre-wrap bg-muted/50 p-3 rounded-lg">
                                    {" "}
                                    {session.notes}
                                  </p>{" "}
                                </div>
                              )}
                              {session.status === "completed" &&
                                session.actionItems &&
                                session.actionItems.length > 0 && (
                                  <div>
                                    {" "}
                                    <Label className="text-muted-foreground">
                                      Action Items
                                    </Label>{" "}
                                    <ul className="mt-1 space-y-2">
                                      {" "}
                                      {session.actionItems.map((item, i) => (
                                        <li
                                          key={i}
                                          className="flex items-start gap-2 text-sm bg-muted/50 p-3 rounded-lg"
                                        >
                                          {" "}
                                          <ListChecks className="h-4 w-4 mt-0.5 text-primary shrink-0" />{" "}
                                          <span>{item}</span>{" "}
                                        </li>
                                      ))}
                                    </ul>{" "}
                                  </div>
                                )}
                              {session.meetingLink && (
                                <div>
                                  {" "}
                                  <Button variant="outline" asChild className="w-full">
                                    <a
                                      href={session.meetingLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {" "}
                                      <ExternalLink className="h-4 w-4 mr-2" /> Open Meeting Link
                                    </a>
                                  </Button>{" "}
                                </div>
                              )}
                            </div>{" "}
                          </DialogContent>{" "}
                        </Dialog>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                  {filteredSessions.length === 0 && (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {" "}
                        No QBR sessions found matching your filter.
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="templates">
          {" "}
          <QBRTemplateBuilder />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
