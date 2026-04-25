import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import {
  Users,
  BookOpen,
  ClipboardList,
  TrendingUp,
  AlertTriangle,
  Plus,
  Trash2,
  CalendarIcon,
  Loader2,
} from "lucide-react";
import type { TrainingModule, TrainingAssignment, User } from "@shared/schema";

interface TrainingStats {
  moduleStats: Array<{
    moduleId: string;
    moduleTitle: string;
    totalAssigned: number;
    completed: number;
    inProgress: number;
    notStarted: number;
    overdue: number;
    completionRate: number;
  }>;
  overallStats: {
    totalUsers: number;
    totalModules: number;
    totalAssignments: number;
    totalCompleted: number;
    totalOverdue: number;
    overallCompletionRate: number;
  };
}

const assignmentFormSchema = z.object({
  moduleId: z.string().min(1, "Please select a module"),
  scope: z.enum(["all_users", "individual", "department"]),
  targetUserId: z.string().optional().nullable(),
  targetDepartment: z.string().optional().nullable(),
  dueDate: z.date().optional().nullable(),
  notes: z.string().optional().nullable(),
});

type AssignmentFormValues = z.infer<typeof assignmentFormSchema>;

export default function TrainingAdmin() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    data: stats,
    isLoading: statsLoading,
    isError: isErrorStats,
  } = useQuery<TrainingStats>({
    queryKey: ["/api/training/stats"],
  });

  const {
    data: assignments,
    isLoading: assignmentsLoading,
    isError: isErrorAssignments,
  } = useQuery<TrainingAssignment[]>({
    queryKey: ["/api/training/assignments"],
  });

  const {
    data: modules,
    isLoading: modulesLoading,
    isError: isErrorModules,
  } = useQuery<TrainingModule[]>({
    queryKey: ["/api/training/modules"],
  });

  const {
    data: users,
    isLoading: usersLoading,
    isError: isErrorUsers,
  } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentFormSchema),
    defaultValues: {
      moduleId: "",
      scope: "all_users",
      targetUserId: null,
      targetDepartment: null,
      dueDate: null,
      notes: null,
    },
  });

  const watchScope = form.watch("scope");

  const createAssignmentMutation = useMutation({
    mutationFn: async (data: AssignmentFormValues) => {
      return apiRequest("POST", "/api/training/assignments", {
        ...data,
        dueDate: data.dueDate?.toISOString() || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training/assignments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/training/stats"] });
      toast({
        title: "Assignment Created",
        description: "Training has been assigned successfully.",
      });
      setDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create training assignment.",
        variant: "destructive",
      });
    },
  });

  const deleteAssignmentMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/training/assignments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training/assignments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/training/stats"] });
      toast({
        title: "Assignment Deleted",
        description: "Training assignment removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete training assignment.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AssignmentFormValues) => {
    createAssignmentMutation.mutate(data);
  };

  const getModuleTitle = (moduleId: string) => {
    return modules?.find((m) => m.id === moduleId)?.title || "Unknown Module";
  };

  const getScopeBadge = (assignment: TrainingAssignment) => {
    if (assignment.scope === "all_users") {
      return <Badge variant="secondary">All Users</Badge>;
    }
    if (assignment.scope === "individual") {
      const user = users?.find((u) => u.id === assignment.targetUserId);
      return <Badge variant="outline"> {user?.firstName || user?.email || "Individual"}</Badge>;
    }
    if (assignment.scope === "department") {
      return <Badge variant="outline">{assignment.targetDepartment || "Department"}</Badge>;
    }
    return <Badge variant="secondary">Unknown</Badge>;
  };

  const overallStats = stats?.overallStats;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Training Administration</h1>{" "}
          <p className="text-muted-foreground mt-1">Manage training assignments</p>{" "}
        </div>{" "}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-create-assignment">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Create Assignment
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="sm:max-w-[500px]">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Create Training Assignment</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Assign a training module to users. The assignment will create progress tracking
                entries.
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <FormField
                  control={form.control}
                  name="moduleId"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Training Module</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-module">
                            {" "}
                            <SelectValue placeholder="Select a module" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {modules?.map((module) => (
                            <SelectItem key={module.id} value={module.id}>
                              {" "}
                              {module.title}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="scope"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Assignment Scope</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="flex flex-col space-y-1"
                        >
                          {" "}
                          <div className="flex items-center space-x-2">
                            {" "}
                            <RadioGroupItem
                              value="all_users"
                              id="scope-all"
                              data-testid="radio-scope-all"
                            />{" "}
                            <label
                              htmlFor="scope-all"
                              className="text-sm font-medium leading-none cursor-pointer"
                            >
                              {" "}
                              All Users
                            </label>{" "}
                          </div>{" "}
                          <div className="flex items-center space-x-2">
                            {" "}
                            <RadioGroupItem
                              value="individual"
                              id="scope-individual"
                              data-testid="radio-scope-individual"
                            />{" "}
                            <label
                              htmlFor="scope-individual"
                              className="text-sm font-medium leading-none cursor-pointer"
                            >
                              {" "}
                              Individual User
                            </label>{" "}
                          </div>{" "}
                          <div className="flex items-center space-x-2">
                            {" "}
                            <RadioGroupItem
                              value="department"
                              id="scope-department"
                              data-testid="radio-scope-department"
                            />{" "}
                            <label
                              htmlFor="scope-department"
                              className="text-sm font-medium leading-none cursor-pointer"
                            >
                              {" "}
                              Department
                            </label>{" "}
                          </div>{" "}
                        </RadioGroup>{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                {watchScope === "individual" && (
                  <FormField
                    control={form.control}
                    name="targetUserId"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Select User</FormLabel>{" "}
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-user">
                              {" "}
                              <SelectValue placeholder="Select a user" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            {users?.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {" "}
                                {user.firstName || user.email || user.id}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />
                )}
                {watchScope === "department" && (
                  <FormField
                    control={form.control}
                    name="targetDepartment"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Department Name</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="Enter department name"
                            data-testid="input-department"
                            {...field}
                            value={field.value || ""}
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      {" "}
                      <FormLabel>Due Date</FormLabel>{" "}
                      <Popover>
                        {" "}
                        <PopoverTrigger asChild>
                          <FormControl>
                            {" "}
                            <Button
                              variant="outline"
                              className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground",
                              )}
                              data-testid="button-due-date"
                            >
                              {" "}
                              {field.value ? format(field.value, "PPP") : "Pick a date"}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />{" "}
                            </Button>{" "}
                          </FormControl>
                        </PopoverTrigger>{" "}
                        <PopoverContent className="w-auto p-0" align="start">
                          {" "}
                          <Calendar
                            mode="single"
                            selected={field.value || undefined}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />{" "}
                        </PopoverContent>{" "}
                      </Popover>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Notes (Optional)</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Add any additional notes about this assignment"
                          className="resize-none"
                          data-testid="input-notes"
                          {...field}
                          value={field.value || ""}
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <DialogFooter>
                  {" "}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    data-testid="button-cancel-assignment"
                  >
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    type="submit"
                    disabled={createAssignmentMutation.isPending}
                    data-testid="button-submit-assignment"
                  >
                    {" "}
                    {createAssignmentMutation.isPending && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Create Assignment
                  </Button>{" "}
                </DialogFooter>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-5">
        {" "}
        {statsLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <Skeleton className="h-4 w-20" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Skeleton className="h-8 w-16" />{" "}
              </CardContent>{" "}
            </Card>
          ))
        ) : (
          <>
            {" "}
            <Card data-testid="card-stat-total-users">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>{" "}
                <Users className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-total-users">
                  {" "}
                  {overallStats?.totalUsers || 0}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-stat-total-modules">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Total Modules</CardTitle>{" "}
                <BookOpen className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-total-modules">
                  {" "}
                  {overallStats?.totalModules || 0}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-stat-total-assigned">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Total Assigned</CardTitle>{" "}
                <ClipboardList className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-total-assigned">
                  {" "}
                  {overallStats?.totalAssignments || 0}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-stat-completion-rate">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>{" "}
                <TrendingUp className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-completion-rate">
                  {" "}
                  {overallStats?.overallCompletionRate || 0}%
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-stat-overdue">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Overdue</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-overdue-count">
                  {" "}
                  {overallStats?.totalOverdue || 0}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </>
        )}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Training Assignments</CardTitle>{" "}
          <CardDescription>Manage all training assignments</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {assignmentsLoading || modulesLoading ? (
            <div className="space-y-2">
              {" "}
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : assignments && assignments.length > 0 ? (
            <div className="space-y-3">
              {" "}
              {assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between gap-4 p-4 rounded-md border"
                  data-testid={`row-assignment-${assignment.id}`}
                >
                  {" "}
                  <div className="flex-1 min-w-0 space-y-1">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap">
                      {" "}
                      <span className="font-medium">
                        {getModuleTitle(assignment.moduleId)}
                      </span>{" "}
                      {getScopeBadge(assignment)}
                      {!assignment.isActive && (
                        <Badge variant="outline" className="text-muted-foreground">
                          {" "}
                          Inactive
                        </Badge>
                      )}
                    </div>{" "}
                    <div className="text-sm text-muted-foreground flex items-center gap-4 flex-wrap">
                      {" "}
                      {assignment.dueDate && (
                        <span>Due: {format(new Date(assignment.dueDate), "PPP")}</span>
                      )}
                      <span>Created: {format(new Date(assignment.createdAt!), "PP")}</span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteAssignmentMutation.mutate(assignment.id)}
                    disabled={deleteAssignmentMutation.isPending}
                    data-testid={`button-delete-assignment-${assignment.id}`}
                  >
                    {" "}
                    <Trash2 className="h-4 w-4" />{" "}
                  </Button>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No training assignments yet</p>{" "}
              <p className="text-sm mt-1">Create an assignment to get started</p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Module Progress</CardTitle>{" "}
          <CardDescription>Detailed progress statistics</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {statsLoading ? (
            <div className="space-y-2">
              {" "}
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : stats?.moduleStats && stats.moduleStats.length > 0 ? (
            <div className="overflow-x-auto">
              {" "}
              <Table data-testid="table-module-progress">
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Module Name</TableHead>{" "}
                    <TableHead className="text-right">Assigned</TableHead>{" "}
                    <TableHead className="text-right">Completed</TableHead>{" "}
                    <TableHead className="text-right">In Progress</TableHead>{" "}
                    <TableHead className="text-right">Not Started</TableHead>{" "}
                    <TableHead className="text-right">Overdue</TableHead>{" "}
                    <TableHead className="text-right">Completion %</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {stats.moduleStats.map((moduleStat) => (
                    <TableRow
                      key={moduleStat.moduleId}
                      data-testid={`row-module-${moduleStat.moduleId}`}
                    >
                      {" "}
                      <TableCell className="font-medium">{moduleStat.moduleTitle}</TableCell>{" "}
                      <TableCell className="text-right">{moduleStat.totalAssigned}</TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <Badge
                          variant="outline"
                          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                        >
                          {" "}
                          {moduleStat.completed}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <Badge
                          variant="outline"
                          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
                        >
                          {" "}
                          {moduleStat.inProgress}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-right">{moduleStat.notStarted}</TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        {moduleStat.overdue > 0 ? (
                          <Badge variant="destructive">{moduleStat.overdue}</Badge>
                        ) : (
                          "0"
                        )}
                      </TableCell>{" "}
                      <TableCell className="text-right font-medium">
                        {" "}
                        {moduleStat.completionRate}%
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No module progress data available</p>{" "}
              <p className="text-sm mt-1">
                Create training modules and assignments to see progress
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
