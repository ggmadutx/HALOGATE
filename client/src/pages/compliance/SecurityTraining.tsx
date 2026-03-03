import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CertificationPageHeader, CertificationEmptyState } from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  GraduationCap,
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Plus,
  Download,
} from "lucide-react";

interface TrainingSummary {
  totalPrograms: number;
  totalAssigned: number;
  totalCompleted: number;
  completionRate: number;
  overdueCount: number;
}

interface TrainingProgram {
  id: string;
  title: string;
  category: string;
  targetRoles: string[];
  frequency: string;
  durationMinutes: number;
  isRequired: boolean;
  isActive: boolean;
  description?: string;
  createdAt?: string;
}

interface TrainingCompletion {
  id: string;
  userName: string;
  userRole: string;
  programId: string;
  status: string;
  score?: number;
  completedAt?: string;
  dueDate?: string;
  program?: { title: string };
}

interface ApiResponse<T> {
  data: T;
}

const programFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  targetRoles: z.string().min(1, "Target roles are required"),
  frequency: z.string().min(1, "Frequency is required"),
  durationMinutes: z.coerce.number().min(1, "Duration must be at least 1 minute"),
  isRequired: z.boolean().default(true),
  isActive: z.boolean().default(true),
  description: z.string().optional(),
});

type ProgramFormValues = z.infer<typeof programFormSchema>;

const completionFormSchema = z.object({
  userName: z.string().min(1, "User name is required"),
  userRole: z.string().min(1, "User role is required"),
  programId: z.string().min(1, "Program is required"),
  status: z.string().min(1, "Status is required"),
  score: z.coerce.number().min(0).max(100).optional(),
  completedAt: z.string().optional(),
});

type CompletionFormValues = z.infer<typeof completionFormSchema>;

function LoadingSkeleton() {
  return (
    <div className="space-y-4" data-testid="loading-skeleton">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-5 w-10 mb-2" />
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4 py-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function statusBadgeVariant(status: string): "default" | "destructive" | "secondary" | "outline" {
  switch (status) {
    case "completed": return "default";
    case "overdue": return "destructive";
    case "assigned": return "outline";
    default: return "secondary";
  }
}

function AddProgramDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast();

  const form = useForm<ProgramFormValues>({
    resolver: zodResolver(programFormSchema),
    defaultValues: {
      title: "",
      category: "general",
      targetRoles: "",
      frequency: "annual",
      durationMinutes: 60,
      isRequired: true,
      isActive: true,
      description: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: ProgramFormValues) => {
      const payload = {
        ...values,
        targetRoles: values.targetRoles.split(",").map((r) => r.trim()).filter(Boolean),
      };
      return apiRequest("POST", "/api/security-training/programs", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security-training/programs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/security-training/summary"] });
      toast({ title: "Program Created", description: "Training program has been added successfully." });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle data-testid="dialog-title-add-program">Add Training Program</DialogTitle>
          <DialogDescription>Create a new security awareness training program.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-program-title" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-program-category">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="general">General Awareness</SelectItem>
                        <SelectItem value="phishing">Phishing Prevention</SelectItem>
                        <SelectItem value="data_protection">Data Protection</SelectItem>
                        <SelectItem value="incident_response">Incident Response</SelectItem>
                        <SelectItem value="compliance">Compliance</SelectItem>
                        <SelectItem value="technical">Technical Security</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-program-frequency">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="onboarding">Onboarding</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="biannual">Biannual</SelectItem>
                        <SelectItem value="annual">Annual</SelectItem>
                        <SelectItem value="ad_hoc">Ad Hoc</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="targetRoles"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target Roles (comma-separated)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="All Staff, Developers, Management" data-testid="input-program-target-roles" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="durationMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} data-testid="input-program-duration" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea {...field} data-testid="input-program-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="isRequired"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Required</FormLabel>
                    <Select onValueChange={(v) => field.onChange(v === "true")} defaultValue={field.value ? "true" : "false"}>
                      <FormControl>
                        <SelectTrigger data-testid="select-program-required">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">Yes</SelectItem>
                        <SelectItem value="false">No</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Active</FormLabel>
                    <Select onValueChange={(v) => field.onChange(v === "true")} defaultValue={field.value ? "true" : "false"}>
                      <FormControl>
                        <SelectTrigger data-testid="select-program-active">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">Yes</SelectItem>
                        <SelectItem value="false">No</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending} data-testid="button-save-program">
                {mutation.isPending ? "Saving..." : "Create Program"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function RecordCompletionDialog({ open, onOpenChange, programs }: { open: boolean; onOpenChange: (open: boolean) => void; programs: TrainingProgram[] }) {
  const { toast } = useToast();

  const form = useForm<CompletionFormValues>({
    resolver: zodResolver(completionFormSchema),
    defaultValues: {
      userName: "",
      userRole: "",
      programId: "",
      status: "completed",
      score: 0,
      completedAt: new Date().toISOString().split("T")[0],
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: CompletionFormValues) => {
      return apiRequest("POST", "/api/security-training/completions", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security-training/completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/security-training/summary"] });
      toast({ title: "Completion Recorded", description: "Training completion has been recorded successfully." });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle data-testid="dialog-title-record-completion">Record Training Completion</DialogTitle>
          <DialogDescription>Record a training completion for a user.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <FormField
              control={form.control}
              name="userName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>User Name</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-completion-user-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="userRole"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-completion-user-role" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="programId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Program</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-completion-program">
                        <SelectValue placeholder="Select a program" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {programs.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-completion-status">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Score (0-100)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-completion-score" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="completedAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Completed Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} data-testid="input-completion-date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending} data-testid="button-save-completion">
                {mutation.isPending ? "Saving..." : "Record Completion"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

const bulkAssignSchema = z.object({
  programId: z.string().min(1, "Program is required"),
  userNames: z.string().min(1, "At least one user name is required"),
  userRole: z.string().min(1, "Role is required"),
  dueDate: z.string().min(1, "Due date is required"),
});

type BulkAssignValues = z.infer<typeof bulkAssignSchema>;

function BulkAssignDialog({ open, onOpenChange, programs }: { open: boolean; onOpenChange: (open: boolean) => void; programs: TrainingProgram[] }) {
  const { toast } = useToast();

  const form = useForm<BulkAssignValues>({
    resolver: zodResolver(bulkAssignSchema),
    defaultValues: {
      programId: "",
      userNames: "",
      userRole: "",
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: BulkAssignValues) => {
      const names = values.userNames.split(",").map(n => n.trim()).filter(Boolean);
      await Promise.all(
        names.map(name =>
          apiRequest("POST", "/api/security-training/completions", {
            userName: name,
            userRole: values.userRole,
            programId: values.programId,
            status: "assigned",
            dueDate: values.dueDate,
          })
        )
      );
      return names.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ["/api/security-training/completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/security-training/summary"] });
      toast({ title: "Training Assigned", description: `Training assigned to ${count} user${count !== 1 ? "s" : ""}.` });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle data-testid="dialog-title-bulk-assign">Assign Training</DialogTitle>
          <DialogDescription>Assign a training program to one or more users at once.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <FormField
              control={form.control}
              name="programId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Training Program</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-bulk-assign-program">
                        <SelectValue placeholder="Select a program" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {programs.filter(p => p.isActive).map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="userNames"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>User Names (comma-separated)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Alice Smith, Bob Jones, Carol Williams"
                      rows={2}
                      data-testid="input-bulk-assign-users"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="userRole"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="All Staff" data-testid="input-bulk-assign-role" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-bulk-assign-due-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending} data-testid="button-bulk-assign-submit">
                {mutation.isPending ? "Assigning..." : "Assign Training"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function TrainingProgramsTab() {
  const [addOpen, setAddOpen] = useState(false);

  const { data, isLoading } = useQuery<ApiResponse<TrainingProgram[]>>({
    queryKey: ["/api/security-training/programs"],
  });

  const programs = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-4" data-testid="tab-training-programs">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-lg" data-testid="text-programs-title">Training Programs</CardTitle>
          <Button onClick={() => setAddOpen(true)} data-testid="button-add-program">
            <Plus className="h-4 w-4 mr-2" />
            Add Program
          </Button>
        </CardHeader>
        <CardContent>
          {programs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-programs">
              No training programs found. Add your first program to get started.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table data-testid="table-programs">
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Target Roles</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {programs.map((program) => (
                    <TableRow key={program.id} data-testid={`row-program-${program.id}`}>
                      <TableCell className="font-medium" data-testid={`text-program-title-${program.id}`}>
                        {program.title}
                      </TableCell>
                      <TableCell data-testid={`text-program-category-${program.id}`}>
                        <Badge variant="outline">{program.category}</Badge>
                      </TableCell>
                      <TableCell data-testid={`text-program-roles-${program.id}`}>
                        <div className="flex gap-1 flex-wrap">
                          {(program.targetRoles || []).map((role, idx) => (
                            <Badge key={idx} variant="secondary">{role}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-program-frequency-${program.id}`}>
                        {program.frequency}
                      </TableCell>
                      <TableCell data-testid={`text-program-duration-${program.id}`}>
                        {program.durationMinutes} min
                      </TableCell>
                      <TableCell data-testid={`text-program-required-${program.id}`}>
                        {program.isRequired ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell data-testid={`text-program-active-${program.id}`}>
                        <Badge variant={program.isActive ? "default" : "secondary"}>
                          {program.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      <AddProgramDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}

function CompletionsTab() {
  const [recordOpen, setRecordOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const { data: completionsData, isLoading: completionsLoading } = useQuery<ApiResponse<TrainingCompletion[]>>({
    queryKey: ["/api/security-training/completions"],
  });

  const { data: programsData } = useQuery<ApiResponse<TrainingProgram[]>>({
    queryKey: ["/api/security-training/programs"],
  });

  const completions = completionsData?.data || [];
  const programs = programsData?.data || [];

  if (completionsLoading) return <LoadingSkeleton />;

  const sortedCompletions = [...completions].sort((a, b) => {
    if (a.status === "overdue" && b.status !== "overdue") return -1;
    if (a.status !== "overdue" && b.status === "overdue") return 1;
    return 0;
  });

  return (
    <div className="space-y-4" data-testid="tab-completions">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-lg" data-testid="text-completions-title">Training Completions</CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                const headers = ["User Name", "Role", "Program", "Status", "Score", "Due Date", "Completed Date"];
                const rows = sortedCompletions.map(c => [
                  `"${c.userName}"`,
                  `"${c.userRole}"`,
                  `"${c.program?.title || c.programId}"`,
                  `"${c.status}"`,
                  c.score != null ? String(c.score) : "",
                  c.dueDate ? new Date(c.dueDate).toLocaleDateString() : "",
                  c.completedAt ? new Date(c.completedAt).toLocaleDateString() : "",
                ].join(","));
                const csv = [headers.join(","), ...rows].join("\n");
                const blob = new Blob([csv], { type: "text/csv" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `training_completions_${new Date().toISOString().split("T")[0]}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              data-testid="button-export-completions"
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => setAssignOpen(true)} data-testid="button-assign-training">
              <Users className="h-4 w-4 mr-2" />
              Assign Training
            </Button>
            <Button onClick={() => setRecordOpen(true)} data-testid="button-record-completion">
              <Plus className="h-4 w-4 mr-2" />
              Record Completion
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {sortedCompletions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-completions">
              No training completions recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table data-testid="table-completions">
                <TableHeader>
                  <TableRow>
                    <TableHead>User Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Completed Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedCompletions.map((completion) => {
                    const now = new Date();
                    const due = completion.dueDate ? new Date(completion.dueDate) : null;
                    const isOverdue = due != null && due < now && completion.status !== "completed";
                    const daysUntilDue = due != null
                      ? Math.ceil((due.getTime() - now.getTime()) / 86400000)
                      : null;
                    return (
                    <TableRow
                      key={completion.id}
                      className={completion.status === "overdue" || isOverdue ? "bg-destructive/5" : ""}
                      data-testid={`row-completion-${completion.id}`}
                    >
                      <TableCell className="font-medium" data-testid={`text-completion-user-${completion.id}`}>
                        {completion.userName}
                      </TableCell>
                      <TableCell data-testid={`text-completion-role-${completion.id}`}>
                        {completion.userRole}
                      </TableCell>
                      <TableCell data-testid={`text-completion-program-${completion.id}`}>
                        {completion.program?.title || completion.programId}
                      </TableCell>
                      <TableCell data-testid={`badge-completion-status-${completion.id}`}>
                        <Badge variant={statusBadgeVariant(completion.status)}>
                          {completion.status}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-completion-score-${completion.id}`}>
                        {completion.score != null ? `${completion.score}%` : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-completion-due-${completion.id}`}>
                        {due ? (
                          <span className={isOverdue ? "text-red-500 font-medium" : daysUntilDue !== null && daysUntilDue <= 7 ? "text-amber-500 font-medium" : undefined}>
                            {due.toLocaleDateString()}
                            {isOverdue && <span className="ml-1 text-xs">({Math.abs(daysUntilDue!)}d overdue)</span>}
                            {!isOverdue && daysUntilDue !== null && daysUntilDue <= 7 && (
                              <span className="ml-1 text-xs">({daysUntilDue}d left)</span>
                            )}
                          </span>
                        ) : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-completion-date-${completion.id}`}>
                        {completion.completedAt
                          ? new Date(completion.completedAt).toLocaleDateString()
                          : "-"}
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      <RecordCompletionDialog open={recordOpen} onOpenChange={setRecordOpen} programs={programs} />
      <BulkAssignDialog open={assignOpen} onOpenChange={setAssignOpen} programs={programs} />
    </div>
  );
}

function EffectivenessTab() {
  const { data: summaryData, isLoading: summaryLoading } = useQuery<ApiResponse<TrainingSummary>>({
    queryKey: ["/api/security-training/summary"],
  });

  const { data: programsData, isLoading: programsLoading } = useQuery<ApiResponse<TrainingProgram[]>>({
    queryKey: ["/api/security-training/programs"],
  });

  const { data: completionsData, isLoading: completionsLoading } = useQuery<ApiResponse<TrainingCompletion[]>>({
    queryKey: ["/api/security-training/completions"],
  });

  if (summaryLoading || programsLoading || completionsLoading) return <LoadingSkeleton />;

  const summary = summaryData?.data || { totalPrograms: 0, totalAssigned: 0, totalCompleted: 0, completionRate: 0, overdueCount: 0 };
  const programs = programsData?.data || [];
  const completions = completionsData?.data || [];

  const categoryMap: Record<string, number> = {};
  programs.forEach((p) => {
    categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
  });

  const completedItems = completions.filter((c) => c.status === "completed");
  const avgScore = completedItems.length > 0
    ? Math.round(completedItems.reduce((sum, c) => sum + (c.score || 0), 0) / completedItems.length)
    : 0;

  return (
    <div className="space-y-4" data-testid="tab-effectiveness">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg" data-testid="text-effectiveness-title">Training Effectiveness Overview</CardTitle>
          <CardDescription>Analyze training program completion rates and effectiveness metrics.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div data-testid="section-completion-rate">
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <span className="text-sm font-medium">Overall Completion Rate</span>
              <span className="text-sm text-muted-foreground" data-testid="text-completion-rate-value">
                {summary.completionRate}%
              </span>
            </div>
            <Progress value={summary.completionRate} className="h-3" data-testid="progress-completion-rate" />
          </div>

          <div data-testid="section-avg-score">
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <span className="text-sm font-medium">Average Score</span>
              <span className="text-sm text-muted-foreground" data-testid="text-avg-score-value">
                {avgScore}%
              </span>
            </div>
            <Progress value={avgScore} className="h-3" data-testid="progress-avg-score" />
          </div>

          <div data-testid="section-overdue-trend">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium">Overdue Assignments</span>
            </div>
            <p className="text-2xl font-bold" data-testid="text-overdue-count">{summary.overdueCount}</p>
            <p className="text-xs text-muted-foreground">
              {summary.overdueCount > 0
                ? "Action required: Follow up on overdue training assignments."
                : "All training assignments are up to date."}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="section-programs-by-category">
        {Object.entries(categoryMap).map(([category, count]) => (
          <Card key={category} data-testid={`card-category-${category}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid={`text-category-count-${category}`}>{count}</p>
                  <p className="text-xs text-muted-foreground capitalize">{category.replace(/_/g, " ")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function SecurityTraining() {
  const { data: summaryData, isLoading } = useQuery<ApiResponse<TrainingSummary>>({
    queryKey: ["/api/security-training/summary"],
  });

  const summary = summaryData?.data || { totalPrograms: 0, totalAssigned: 0, totalCompleted: 0, completionRate: 0, overdueCount: 0 };
  const activePrograms = summary.totalPrograms;
  const certConfig = getCertificationConfig("security-training");

  return (
    <div className="space-y-6 p-4 md:p-6" data-testid="page-security-training">
      <div data-testid="section-page-header">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Security Awareness & Training</h1>
        <p className="text-sm text-muted-foreground" data-testid="text-page-subtitle">
          ISO 27001 A.6.3 | Training Program Management
        </p>
      </div>

      {certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met: i === 0 ? summary.totalPrograms > 0
              : i === 1 ? summary.totalPrograms > 0
              : i === 2 ? summary.totalCompleted > 0
              : i === 3 ? summary.completionRate > 0
              : summary.totalPrograms > 0,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={summary.totalPrograms}
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-5 w-10 mb-2" />
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="section-summary-cards">
          <Card data-testid="card-total-programs">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <GraduationCap className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-total-programs">{summary.totalPrograms}</p>
                  <p className="text-xs text-muted-foreground">Total Programs</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-completion-rate">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-completion-rate">{summary.completionRate}%</p>
                  <p className="text-xs text-muted-foreground">Completion Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-overdue-assignments">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {summary.overdueCount > 0 ? (
                      <Badge variant="destructive" data-testid="text-overdue-assignments">{summary.overdueCount}</Badge>
                    ) : (
                      <span data-testid="text-overdue-assignments">0</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">Overdue Assignments</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-active-programs">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-active-programs">{activePrograms}</p>
                  <p className="text-xs text-muted-foreground">Active Programs</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="programs" data-testid="tabs-security-training">
        <TabsList data-testid="tabs-list">
          <TabsTrigger value="programs" data-testid="tab-trigger-programs">
            <GraduationCap className="h-4 w-4 mr-2" />
            Training Programs
          </TabsTrigger>
          <TabsTrigger value="completions" data-testid="tab-trigger-completions">
            <Users className="h-4 w-4 mr-2" />
            Completions
          </TabsTrigger>
          <TabsTrigger value="effectiveness" data-testid="tab-trigger-effectiveness">
            <Award className="h-4 w-4 mr-2" />
            Effectiveness
          </TabsTrigger>
        </TabsList>

        <TabsContent value="programs">
          <TrainingProgramsTab />
        </TabsContent>
        <TabsContent value="completions">
          <CompletionsTab />
        </TabsContent>
        <TabsContent value="effectiveness">
          <EffectivenessTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}