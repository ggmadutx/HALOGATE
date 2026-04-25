import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FlaskConical,
  Plus,
  CheckCircle,
  Clock,
  FileText,
  Calendar,
  Building2,
  Loader2,
  AlertCircle,
  GraduationCap,
  Send,
  Eye,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface SandboxApplication {
  id: string;
  regulatorName: string;
  regulatorCode: string;
  jurisdiction: string;
  status: "preparing" | "submitted" | "under_review" | "accepted" | "graduated";
  productDescription: string;
  innovationElement: string;
  submissionDate: string | null;
  acceptanceDate: string | null;
  graduationDate: string | null;
  nextReportingDate: string | null;
  milestones: { name: string; completed: boolean; date: string | null }[];
  orgId: string;
}

interface SandboxEngagement {
  id: string;
  applicationId: string;
  type: "meeting" | "report" | "review" | "milestone";
  title: string;
  date: string;
  status: "scheduled" | "completed" | "cancelled";
  notes: string;
}

const applicationSchema = z.object({
  regulatorName: z.string().min(1, "Regulator name is required"),
  regulatorCode: z.string().min(1, "Regulator code is required"),
  jurisdiction: z.string().min(1, "Jurisdiction is required"),
  productDescription: z.string().min(10, "Product description must be at least 10 characters"),
  innovationElement: z.string().min(10, "Innovation element must be at least 10 characters"),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

function getStatusBadge(status: SandboxApplication["status"]) {
  switch (status) {
    case "preparing":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <FileText className="h-3 w-3 mr-1" /> Preparing
        </Badge>
      );
    case "submitted":
      return (
        <Badge
          variant="outline"
          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
        >
          {" "}
          <Send className="h-3 w-3 mr-1" /> Submitted
        </Badge>
      );
    case "under_review":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <Eye className="h-3 w-3 mr-1" /> Under Review
        </Badge>
      );
    case "accepted":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Accepted
        </Badge>
      );
    case "graduated":
      return (
        <Badge
          variant="outline"
          className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0"
        >
          {" "}
          <GraduationCap className="h-3 w-3 mr-1" /> Graduated
        </Badge>
      );
  }
}

function getEngagementTypeBadge(type: SandboxEngagement["type"]) {
  const styles: Record<string, string> = {
    meeting: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    report: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    review: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    milestone: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  };
  return (
    <Badge variant="outline" className={`${styles[type]} border-0`}>
      {" "}
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </Badge>
  );
}

const REGULATORS = [
  { code: "FCA", name: "Financial Conduct Authority", jurisdiction: "United Kingdom" },
  { code: "MAS", name: "Monetary Authority of Singapore", jurisdiction: "Singapore" },
  { code: "VARA", name: "Virtual Assets Regulatory Authority", jurisdiction: "UAE (Dubai)" },
  { code: "BaFin", name: "Federal Financial Supervisory Authority", jurisdiction: "Germany" },
  {
    code: "FINMA",
    name: "Swiss Financial Market Supervisory Authority",
    jurisdiction: "Switzerland",
  },
  { code: "HKMA", name: "Hong Kong Monetary Authority", jurisdiction: "Hong Kong" },
  { code: "JFSA", name: "Japan Financial Services Agency", jurisdiction: "Japan" },
  {
    code: "ASIC",
    name: "Australian Securities and Investments Commission",
    jurisdiction: "Australia",
  },
];

export default function SandboxProgram() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);
  const { toast } = useToast();

  const {
    data: applicationsData,
    isLoading: applicationsLoading,
    isError: applicationsError,
  } = useQuery<{ applications: SandboxApplication[]; total: number }>({
    queryKey: ["/api/sandbox/applications"],
  });

  const {
    data: engagementsData,
    isLoading: engagementsLoading,
    isError: engagementsError,
  } = useQuery<{ engagements: SandboxEngagement[]; total: number }>({
    queryKey: ["/api/sandbox/engagements"],
  });

  const form = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      regulatorName: "",
      regulatorCode: "",
      jurisdiction: "",
      productDescription: "",
      innovationElement: "",
    },
  });

  const addApplicationMutation = useMutation({
    mutationFn: async (data: ApplicationFormData) => {
      const response = await apiRequest("POST", "/api/sandbox/applications", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sandbox/applications"] });
      toast({
        title: "Application Created",
        description: "Sandbox application created.",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Create Application",
        description: error?.message || "Could not create the application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const applications = applicationsData?.applications || [];
  const engagements = engagementsData?.engagements || [];

  const activeSandboxes = applications.filter((a) => a.status === "accepted").length;
  const pendingApplications = applications.filter(
    (a) => a.status === "submitted" || a.status === "under_review",
  ).length;
  const graduatedPrograms = applications.filter((a) => a.status === "graduated").length;

  const upcomingDeadlines = applications
    .filter((a) => a.nextReportingDate)
    .map((a) => ({ ...a, nextDate: new Date(a.nextReportingDate!) }))
    .sort((a, b) => a.nextDate.getTime() - b.nextDate.getTime())
    .slice(0, 5);

  const handleRegulatorChange = (code: string) => {
    const regulator = REGULATORS.find((r) => r.code === code);
    if (regulator) {
      form.setValue("regulatorCode", regulator.code);
      form.setValue("regulatorName", regulator.name);
      form.setValue("jurisdiction", regulator.jurisdiction);
    }
  };

  const onSubmit = (data: ApplicationFormData) => {
    addApplicationMutation.mutate(data);
  };

  const getApplicationEngagements = (appId: string) => {
    return engagements.filter((e) => e.applicationId === appId);
  };

  return (
    <div className="space-y-6">
      {" "}
      <div
        className="flex flex-wrap items-start justify-between gap-4"
        data-testid="header-sandbox-program"
      >
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="title-sandbox-program">
            {" "}
            Regulatory Sandbox Program
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-sandbox-program">
            Manage regulatory sandbox applications
          </p>{" "}
        </div>{" "}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-add-application">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Application
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-lg">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Create Sandbox Application</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Start a new regulatory sandbox application
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <FormItem>
                  {" "}
                  <FormLabel>Regulator</FormLabel>{" "}
                  <Select onValueChange={handleRegulatorChange}>
                    {" "}
                    <SelectTrigger data-testid="select-regulator">
                      {" "}
                      <SelectValue placeholder="Select regulator" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {REGULATORS.map((r) => (
                        <SelectItem key={r.code} value={r.code}>
                          {" "}
                          {r.code} - {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </FormItem>{" "}
                <FormField
                  control={form.control}
                  name="productDescription"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Product Description</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Describe your product or service..."
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-product-description"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="innovationElement"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Innovation Element</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Describe the innovative aspects..."
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-innovation-element"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={addApplicationMutation.isPending}
                  data-testid="button-submit-application"
                >
                  {" "}
                  {addApplicationMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Create Application
                </Button>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card data-testid="stat-active-sandboxes">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Sandboxes</CardTitle>{" "}
            <FlaskConical className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="value-active-sandboxes"
            >
              {" "}
              {activeSandboxes}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Currently participating</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending-applications">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Applications Pending</CardTitle>{" "}
            <Clock className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-yellow-600 dark:text-yellow-400"
              data-testid="value-pending-applications"
            >
              {" "}
              {pendingApplications}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Awaiting decision</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-graduated-programs">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Graduated Programs</CardTitle>{" "}
            <GraduationCap className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-purple-600 dark:text-purple-400"
              data-testid="value-graduated-programs"
            >
              {" "}
              {graduatedPrograms}
            </div>{" "}
            <p className="text-xs text-muted-foreground">completed</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid gap-6 lg:grid-cols-3">
        {" "}
        <div className="lg:col-span-2">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FlaskConical className="h-5 w-5" /> Sandbox Applications
              </CardTitle>{" "}
              <CardDescription>Track regulatory sandbox applications</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {applicationsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-40" />
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <FlaskConical className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No sandbox applications</p>{" "}
                  <p className="text-xs mt-1">
                    Create a new application to start the sandbox process
                  </p>{" "}
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {applications.map((app) => {
                    const appEngagements = getApplicationEngagements(app.id);
                    const completedMilestones = app.milestones.filter((m) => m.completed).length;
                    const totalMilestones = app.milestones.length;
                    const progress =
                      totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

                    return (
                      <div
                        key={app.id}
                        className="p-4 rounded-md border bg-card/50"
                        data-testid={`card-application-${app.id}`}
                      >
                        {" "}
                        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                          {" "}
                          <div>
                            {" "}
                            <div className="flex items-center gap-2 mb-1">
                              {" "}
                              <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
                              <span className="font-medium">{app.regulatorCode}</span>{" "}
                              <span className="text-muted-foreground">-</span>{" "}
                              <span className="text-sm text-muted-foreground">
                                {app.regulatorName}
                              </span>{" "}
                            </div>{" "}
                            <Badge variant="secondary">{app.jurisdiction}</Badge>{" "}
                          </div>{" "}
                          {getStatusBadge(app.status)}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {" "}
                          {app.productDescription}
                        </p>{" "}
                        {totalMilestones > 0 && (
                          <div className="mb-3">
                            {" "}
                            <div className="flex justify-between text-xs text-muted-foreground mb-1">
                              {" "}
                              <span>Progress</span>{" "}
                              <span>
                                {completedMilestones}/{totalMilestones} milestones
                              </span>{" "}
                            </div>{" "}
                            <Progress value={progress} className="h-2" />{" "}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                          {" "}
                          {app.submissionDate && (
                            <span>
                              Submitted: {format(new Date(app.submissionDate), "MMM d, yyyy")}
                            </span>
                          )}
                          {app.nextReportingDate && (
                            <span className="text-orange-600 dark:text-orange-400">
                              {" "}
                              Next Report: {format(new Date(app.nextReportingDate), "MMM d, yyyy")}
                            </span>
                          )}
                        </div>{" "}
                        {appEngagements.length > 0 && (
                          <div className="mt-3 pt-3 border-t">
                            {" "}
                            <p className="text-xs text-muted-foreground mb-2">
                              Recent Engagements
                            </p>{" "}
                            <div className="space-y-1">
                              {" "}
                              {appEngagements.slice(0, 3).map((eng) => (
                                <div
                                  key={eng.id}
                                  className="flex items-center justify-between text-xs"
                                >
                                  {" "}
                                  <div className="flex items-center gap-2">
                                    {" "}
                                    {getEngagementTypeBadge(eng.type)}
                                    <span>{eng.title}</span>{" "}
                                  </div>{" "}
                                  <span className="text-muted-foreground">
                                    {" "}
                                    {format(new Date(eng.date), "MMM d")}
                                  </span>{" "}
                                </div>
                              ))}
                            </div>{" "}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="space-y-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Calendar className="h-5 w-5" /> Reporting Calendar
              </CardTitle>{" "}
              <CardDescription>Upcoming report deadlines</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {upcomingDeadlines.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  {" "}
                  <Calendar className="h-8 w-8 mb-2 opacity-40" />{" "}
                  <p className="text-xs">No upcoming deadlines</p>{" "}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {upcomingDeadlines.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`deadline-${app.id}`}
                    >
                      {" "}
                      <div>
                        {" "}
                        <p className="font-medium text-sm">{app.regulatorCode}</p>{" "}
                        <p className="text-xs text-muted-foreground">{app.jurisdiction}</p>{" "}
                      </div>{" "}
                      <div className="text-right">
                        {" "}
                        <p className="text-sm font-medium text-orange-600 dark:text-orange-400">
                          {" "}
                          {format(app.nextDate, "MMM d")}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          {formatDistanceToNow(app.nextDate, { addSuffix: true })}
                        </p>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Building2 className="h-5 w-5" /> Supported Regulators
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-2">
                {" "}
                {REGULATORS.map((r) => (
                  <div key={r.code} className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="font-medium">{r.code}</span>{" "}
                    <span className="text-muted-foreground text-xs">{r.jurisdiction}</span>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
