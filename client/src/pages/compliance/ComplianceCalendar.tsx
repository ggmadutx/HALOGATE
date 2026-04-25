import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Plus,
  Calendar,
  List,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit,
  Trash2,
  Bell,
  FileText,
  Shield,
  Building2,
  GraduationCap,
  AlertTriangle,
  AlertCircle,
  Tag,
  User,
  RefreshCw,
  Zap,
} from "lucide-react";
import { Link } from "wouter";
import type { ComplianceEvent, InsertComplianceEvent, User as UserType } from "@shared/schema";
import { insertComplianceEventSchema } from "@shared/schema";
import { z } from "zod";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";

type EventType =
  | "policy_review"
  | "audit"
  | "vendor_assessment"
  | "training_deadline"
  | "compliance_deadline"
  | "incident_followup"
  | "custom";

const EVENT_TYPE_CONFIG: Record<
  EventType,
  { label: string; color: string; bgColor: string; icon: typeof FileText }
> = {
  policy_review: {
    label: "Policy Review",
    color: "text-blue-700 dark:text-blue-400",
    bgColor: "bg-blue-500/10 dark:bg-blue-500/20 border-blue-500/30",
    icon: FileText,
  },
  audit: {
    label: "Audit",
    color: "text-violet-700 dark:text-violet-400",
    bgColor: "bg-violet-500/10 dark:bg-violet-500/20 border-violet-500/30",
    icon: Shield,
  },
  vendor_assessment: {
    label: "Vendor Assessment",
    color: "text-orange-700 dark:text-orange-400",
    bgColor: "bg-orange-500/10 dark:bg-orange-500/20 border-orange-500/30",
    icon: Building2,
  },
  training_deadline: {
    label: "Training Deadline",
    color: "text-green-700 dark:text-green-400",
    bgColor: "bg-green-500/10 dark:bg-green-500/20 border-green-500/30",
    icon: GraduationCap,
  },
  compliance_deadline: {
    label: "Compliance Deadline",
    color: "text-red-700 dark:text-red-400",
    bgColor: "bg-red-500/10 dark:bg-red-500/20 border-red-500/30",
    icon: AlertTriangle,
  },
  incident_followup: {
    label: "Incident Followup",
    color: "text-amber-700 dark:text-amber-400",
    bgColor: "bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/30",
    icon: AlertCircle,
  },
  custom: {
    label: "Custom",
    color: "text-gray-700 dark:text-gray-400",
    bgColor: "bg-gray-500/10 dark:bg-gray-500/20 border-gray-500/30",
    icon: Tag,
  },
};

const eventFormSchema = insertComplianceEventSchema.extend({
  title: z.string().min(1, "Title is required"),
  eventType: z.enum([
    "policy_review",
    "audit",
    "vendor_assessment",
    "training_deadline",
    "compliance_deadline",
    "incident_followup",
    "custom",
  ]),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

function EventTypeBadge({ type }: { type: string }) {
  const config = EVENT_TYPE_CONFIG[type as EventType] || EVENT_TYPE_CONFIG.custom;
  const Icon = config.icon;
  return (
    <Badge
      variant="outline"
      className={`${config.bgColor} ${config.color} border`}
      data-testid={`badge-event-type-${type}`}
    >
      {" "}
      <Icon className="h-3 w-3 mr-1" /> {config.label}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusColors: Record<string, string> = {
    upcoming: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
    in_progress: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
    completed: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30",
    overdue: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30",
  };
  return (
    <Badge
      variant="outline"
      className={`${statusColors[status] || statusColors.upcoming} border capitalize`}
    >
      {" "}
      {status?.replace(/_/g, " ") || "Upcoming"}
    </Badge>
  );
}

interface CalendarGridProps {
  currentMonth: Date;
  events: ComplianceEvent[];
  onEventClick: (event: ComplianceEvent) => void;
  onDateClick: (date: Date) => void;
}

function CalendarGrid({ currentMonth, events, onEventClick, onDateClick }: CalendarGridProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startDayOfWeek = monthStart.getDay();
  const paddingDays = Array(startDayOfWeek).fill(null);

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.startDate);
      return isSameDay(eventDate, day);
    });
  };

  return (
    <div className="border rounded-lg overflow-hidden" data-testid="calendar-grid">
      {" "}
      <div className="grid grid-cols-7 bg-muted/50">
        {" "}
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="p-3 text-center text-sm font-medium text-muted-foreground border-b"
          >
            {" "}
            {day}
          </div>
        ))}
      </div>{" "}
      <div className="grid grid-cols-7">
        {" "}
        {paddingDays.map((_, index) => (
          <div
            key={`padding-${index}`}
            className="min-h-[100px] p-2 bg-muted/20 border-b border-r"
          />
        ))}
        {days.map((day) => {
          const dayEvents = getEventsForDay(day);
          const isCurrentDay = isToday(day);
          return (
            <div
              key={day.toISOString()}
              className={`min-h-[100px] p-2 border-b border-r cursor-pointer hover-elevate ${
                !isSameMonth(day, currentMonth) ? "bg-muted/20" : ""
              }`}
              onClick={() => onDateClick(day)}
              data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
            >
              {" "}
              <div
                className={`text-sm mb-1 ${
                  isCurrentDay
                    ? "w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold"
                    : "text-muted-foreground"
                }`}
              >
                {" "}
                {format(day, "d")}
              </div>{" "}
              <div className="space-y-1">
                {" "}
                {dayEvents.slice(0, 3).map((event) => {
                  const config =
                    EVENT_TYPE_CONFIG[event.eventType as EventType] || EVENT_TYPE_CONFIG.custom;
                  return (
                    <div
                      key={event.id}
                      className={`text-xs p-1 rounded truncate cursor-pointer ${config.bgColor} ${config.color}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                      data-testid={`calendar-event-${event.id}`}
                    >
                      {" "}
                      {event.title}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-muted-foreground">+{dayEvents.length - 3} more</div>
                )}
              </div>{" "}
            </div>
          );
        })}
      </div>{" "}
    </div>
  );
}

export default function ComplianceCalendar() {
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ComplianceEvent | null>(null);
  const [viewingEvent, setViewingEvent] = useState<ComplianceEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [reminderDays, setReminderDays] = useState<number>(7);
  const { toast } = useToast();

  const {
    data: events,
    isLoading: eventsLoading,
    isError: eventsError,
  } = useQuery<ComplianceEvent[]>({
    queryKey: ["/api/calendar/events"],
  });

  const { data: users } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: "",
      eventType: "custom",
      startDate: "",
      endDate: "",
      isAllDay: false,
      isRecurring: false,
      assignedTo: "",
      status: "upcoming",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: EventFormValues) => {
      const payload = {
        ...data,
        assignedTo: data.assignedTo || null,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.endDate ? new Date(data.endDate).toISOString() : null,
      };
      return apiRequest("POST", "/api/calendar/events", payload);
    },
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/events"] });
      if (reminderDays > 0) {
        try {
          const event = await response.json();
          const reminderDate = new Date(event.startDate);
          reminderDate.setDate(reminderDate.getDate() - reminderDays);
          await apiRequest("POST", "/api/calendar/reminders", {
            eventId: event.id,
            reminderDate: reminderDate.toISOString(),
            reminderType: "email",
          });
        } catch (e) {
          console.error("Failed to create reminder:", e);
        }
      }
      toast({ title: "Event Created", description: "The compliance event has been added to your" });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create event.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: EventFormValues & { id: string }) => {
      const { id, ...payload } = data;
      return apiRequest("PATCH", `/api/calendar/events/${id}`, {
        ...payload,
        assignedTo: payload.assignedTo || null,
        startDate: new Date(payload.startDate).toISOString(),
        endDate: payload.endDate ? new Date(payload.endDate).toISOString() : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/events"] });
      toast({ title: "Event Updated", description: "The compliance event updated." });
      setEditingEvent(null);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update event.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/calendar/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/events"] });
      toast({ title: "Event Deleted", description: "The compliance event removed." });
      setViewingEvent(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete event.",
        variant: "destructive",
      });
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/compliance-calendar/auto-populate"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calendar/events"] });
      toast({
        title: "Deadlines Synced",
        description: "Calendar updated with latest deadlines from all compliance",
      });
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Could not sync deadlines. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Auto-sync on first load if calendar is empty
  useEffect(() => {
    if (events && events.length === 0) {
      syncMutation.mutate();
    }
  }, [events?.length === 0]);

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    let filtered = events;
    if (typeFilter !== "all") {
      filtered = filtered.filter((e) => e.eventType === typeFilter);
    }
    return filtered.sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    );
  }, [events, typeFilter]);

  const handleAddEvent = () => {
    form.reset({
      title: "",
      eventType: "custom",
      startDate: selectedDate ? format(selectedDate, "yyyy-MM-dd'T'HH:mm") : "",
      endDate: "",
      isAllDay: false,
      isRecurring: false,
      assignedTo: "",
      status: "upcoming",
    });
    setIsAddDialogOpen(true);
  };

  const handleEditEvent = (event: ComplianceEvent) => {
    form.reset({
      title: event.title,
      description: event.description || "",
      eventType: event.eventType as EventType,
      startDate: format(new Date(event.startDate), "yyyy-MM-dd'T'HH:mm"),
      endDate: event.endDate ? format(new Date(event.endDate), "yyyy-MM-dd'T'HH:mm") : "",
      isAllDay: event.isAllDay || false,
      isRecurring: event.isRecurring || false,
      assignedTo: event.assignedTo || "",
      status: event.status || "upcoming",
    });
    setEditingEvent(event);
  };

  const handleSubmit = (data: EventFormValues) => {
    if (editingEvent) {
      updateMutation.mutate({ ...data, id: editingEvent.id });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEventClick = (event: ComplianceEvent) => {
    setViewingEvent(event);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    form.setValue("startDate", format(date, "yyyy-MM-dd'T'HH:mm"));
    setIsAddDialogOpen(true);
  };

  const assignedUser = (userId: string | null | undefined) => {
    if (!userId || !users) return null;
    return users.find((u) => u.id === userId);
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Compliance Calendar</h1>{" "}
          <p className="text-muted-foreground mt-1">
            Track compliance events, deadlines, and reviews
          </p>{" "}
        </div>{" "}
        <div className="flex gap-2">
          {" "}
          <Button
            variant="outline"
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            data-testid="button-sync-deadlines"
          >
            {" "}
            <RefreshCw
              className={`h-4 w-4 mr-2 ${syncMutation.isPending ? "animate-spin" : ""}`}
            />{" "}
            {syncMutation.isPending ? "Syncing..." : "Sync Deadlines"}
          </Button>{" "}
          <Button onClick={handleAddEvent} data-testid="button-add-event">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Add Event
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Tabs value={view} onValueChange={(v) => setView(v as "calendar" | "list")}>
                {" "}
                <TabsList>
                  {" "}
                  <TabsTrigger value="calendar" data-testid="tab-calendar-view">
                    {" "}
                    <Calendar className="h-4 w-4 mr-2" /> Calendar
                  </TabsTrigger>{" "}
                  <TabsTrigger value="list" data-testid="tab-list-view">
                    {" "}
                    <List className="h-4 w-4 mr-2" /> List
                  </TabsTrigger>{" "}
                </TabsList>{" "}
              </Tabs>{" "}
            </div>{" "}
            <div className="flex flex-wrap items-center gap-4">
              {" "}
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                {" "}
                <SelectTrigger className="w-[200px]" data-testid="select-type-filter">
                  {" "}
                  <SelectValue placeholder="Filter by type" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Types</SelectItem>{" "}
                  {Object.entries(EVENT_TYPE_CONFIG).map(([value, config]) => (
                    <SelectItem key={value} value={value}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              {view === "calendar" && (
                <div className="flex items-center gap-2">
                  {" "}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    data-testid="button-prev-month"
                  >
                    {" "}
                    <ChevronLeft className="h-4 w-4" />{" "}
                  </Button>{" "}
                  <span className="font-medium min-w-[140px] text-center">
                    {" "}
                    {format(currentMonth, "MMMM yyyy")}
                  </span>{" "}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    data-testid="button-next-month"
                  >
                    {" "}
                    <ChevronRight className="h-4 w-4" />{" "}
                  </Button>{" "}
                </div>
              )}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {eventsLoading ? (
            <div className="space-y-4">
              {" "}
              <Skeleton className="h-[400px] w-full" />{" "}
            </div>
          ) : view === "calendar" ? (
            <CalendarGrid
              currentMonth={currentMonth}
              events={filteredEvents}
              onEventClick={handleEventClick}
              onDateClick={handleDateClick}
            />
          ) : (
            <div className="border rounded-lg overflow-hidden">
              {" "}
              <Table data-testid="table-events">
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Title</TableHead> <TableHead>Type</TableHead>{" "}
                    <TableHead>Start Date</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Assigned To</TableHead>{" "}
                    <TableHead className="w-[100px]">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredEvents.length === 0 ? (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={6} className="py-10">
                        <div className="flex flex-col items-center gap-4 text-center">
                          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                            <Calendar className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">No compliance events yet</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              Add your deadlines manually or pull them straight from your readiness
                              paths.
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Link href="/compliance-autopilot">
                              <Button
                                size="sm"
                                variant="outline"
                                data-testid="button-import-from-paths"
                              >
                                <Zap className="h-3.5 w-3.5 mr-1.5" />
                                Import from Readiness Paths
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </TableCell>{" "}
                    </TableRow>
                  ) : (
                    filteredEvents.map((event) => {
                      const user = assignedUser(event.assignedTo);
                      return (
                        <TableRow
                          key={event.id}
                          className="cursor-pointer hover-elevate"
                          onClick={() => handleEventClick(event)}
                          data-testid={`row-event-${event.id}`}
                        >
                          {" "}
                          <TableCell className="font-medium">{event.title}</TableCell>{" "}
                          <TableCell>
                            <EventTypeBadge type={event.eventType} />
                          </TableCell>{" "}
                          <TableCell>{format(new Date(event.startDate), "MMM d, yyyy")}</TableCell>{" "}
                          <TableCell>
                            <StatusBadge status={event.status || "upcoming"} />
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {user ? (
                              <div className="flex items-center gap-2">
                                {" "}
                                <User className="h-4 w-4 text-muted-foreground" />{" "}
                                <span>
                                  {user.firstName} {user.lastName}
                                </span>{" "}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">Unassigned</span>
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-1">
                              {" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditEvent(event);
                                }}
                                data-testid={`button-edit-event-${event.id}`}
                              >
                                {" "}
                                <Edit className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteMutation.mutate(event.id);
                                }}
                                data-testid={`button-delete-event-${event.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog
        open={isAddDialogOpen || !!editingEvent}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddDialogOpen(false);
            setEditingEvent(null);
            form.reset();
          }
        }}
      >
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editingEvent ? "Edit Event" : "Add Compliance Event"}</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {editingEvent
                ? "Update the event details below."
                : "Create a new compliance event to track on your calendar."}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              {" "}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Title</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Event title"
                        {...field}
                        data-testid="input-event-title"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Event description"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-event-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="eventType"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Event Type</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-event-type">
                          {" "}
                          <SelectValue placeholder="Select event type" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {Object.entries(EVENT_TYPE_CONFIG).map(([value, config]) => (
                          <SelectItem key={value} value={value}>
                            {config.label}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Start Date</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="datetime-local"
                          {...field}
                          data-testid="input-start-date"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>End Date</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="datetime-local"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-end-date"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <div className="flex flex-wrap items-center gap-6">
                {" "}
                <FormField
                  control={form.control}
                  name="isAllDay"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      {" "}
                      <FormControl>
                        {" "}
                        <Checkbox
                          checked={field.value || false}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-all-day"
                        />{" "}
                      </FormControl>{" "}
                      <FormLabel className="cursor-pointer">All Day</FormLabel>{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="isRecurring"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      {" "}
                      <FormControl>
                        {" "}
                        <Checkbox
                          checked={field.value || false}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-recurring"
                        />{" "}
                      </FormControl>{" "}
                      <FormLabel className="cursor-pointer">Recurring</FormLabel>{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Assigned To</FormLabel>{" "}
                    <Select
                      onValueChange={(v) => field.onChange(v === "__unassigned__" ? "" : v)}
                      value={field.value || "__unassigned__"}
                    >
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-assigned-to">
                          {" "}
                          <SelectValue placeholder="Select assignee" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="__unassigned__">Unassigned</SelectItem>{" "}
                        {users?.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {" "}
                            {user.firstName} {user.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              {!editingEvent && (
                <div className="space-y-2">
                  {" "}
                  <Label className="flex items-center gap-2">
                    {" "}
                    <Bell className="h-4 w-4" /> Reminder
                  </Label>{" "}
                  <Select
                    value={reminderDays.toString()}
                    onValueChange={(v) => setReminderDays(parseInt(v))}
                  >
                    {" "}
                    <SelectTrigger data-testid="select-reminder">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="0">No reminder</SelectItem>{" "}
                      <SelectItem value="1">1 day before</SelectItem>{" "}
                      <SelectItem value="3">3 days before</SelectItem>{" "}
                      <SelectItem value="7">1 week before</SelectItem>{" "}
                      <SelectItem value="14">2 weeks before</SelectItem>{" "}
                      <SelectItem value="30">1 month before</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>
              )}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddDialogOpen(false);
                    setEditingEvent(null);
                    form.reset();
                  }}
                  data-testid="button-cancel"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-save-event"
                >
                  {" "}
                  {createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingEvent
                      ? "Update Event"
                      : "Create Event"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={!!viewingEvent} onOpenChange={(open) => !open && setViewingEvent(null)}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{viewingEvent?.title}</DialogTitle>{" "}
            <DialogDescription> Event details</DialogDescription>{" "}
          </DialogHeader>{" "}
          {viewingEvent && (
            <div className="space-y-4">
              {" "}
              <div className="flex flex-wrap items-center gap-2">
                {" "}
                <EventTypeBadge type={viewingEvent.eventType} />{" "}
                <StatusBadge status={viewingEvent.status || "upcoming"} />{" "}
              </div>{" "}
              {viewingEvent.description && (
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Description</Label>{" "}
                  <p className="mt-1">{viewingEvent.description}</p>{" "}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Start Date</Label>{" "}
                  <p className="mt-1 flex items-center gap-2">
                    {" "}
                    <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                    {format(new Date(viewingEvent.startDate), "PPP p")}
                  </p>{" "}
                </div>{" "}
                {viewingEvent.endDate && (
                  <div>
                    {" "}
                    <Label className="text-muted-foreground">End Date</Label>{" "}
                    <p className="mt-1 flex items-center gap-2">
                      {" "}
                      <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                      {format(new Date(viewingEvent.endDate), "PPP p")}
                    </p>{" "}
                  </div>
                )}
              </div>{" "}
              <div className="flex flex-wrap items-center gap-4">
                {" "}
                {viewingEvent.isAllDay && <Badge variant="secondary">All Day</Badge>}
                {viewingEvent.isRecurring && <Badge variant="secondary">Recurring</Badge>}
              </div>{" "}
              {viewingEvent.assignedTo && (
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Assigned To</Label>{" "}
                  <p className="mt-1 flex items-center gap-2">
                    {" "}
                    <User className="h-4 w-4 text-muted-foreground" />{" "}
                    {(() => {
                      const user = assignedUser(viewingEvent.assignedTo);
                      return user ? `${user.firstName} ${user.lastName}` : "Unknown";
                    })()}
                  </p>{" "}
                </div>
              )}
              <DialogFooter>
                {" "}
                <Button
                  variant="outline"
                  onClick={() => {
                    handleEditEvent(viewingEvent);
                    setViewingEvent(null);
                  }}
                  data-testid="button-edit-from-view"
                >
                  {" "}
                  <Edit className="h-4 w-4 mr-2" /> Edit
                </Button>{" "}
                <Button
                  variant="destructive"
                  onClick={() => deleteMutation.mutate(viewingEvent.id)}
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-from-view"
                >
                  {" "}
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </Button>{" "}
              </DialogFooter>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
