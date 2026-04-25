import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  WorkflowDesigner,
  WorkflowStep as DesignerStep,
} from "@/components/dashboard/WorkflowDesigner";
import { WorkflowProgressDashboard } from "@/components/dashboard/WorkflowProgressDashboard";
import {
  Workflow,
  Search,
  Play,
  Pause,
  Eye,
  Edit,
  Trash2,
  Clock,
  Users,
  ShieldCheck,
  AlertTriangle,
  FileText,
  BookOpen,
  Scale,
  BarChart3,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Timer,
  Zap,
  Plus,
  ArrowRight,
  LayoutGrid,
  List,
  RefreshCw,
  Loader2,
  ChevronRight,
  Activity,
  Target,
  Building2,
  UserCheck,
  ClipboardList,
  Bell,
  Settings,
  Calendar,
  Kanban,
  GitBranch,
  Link2,
  History,
  Download,
  Copy,
  PenTool,
  Server,
} from "lucide-react";
import { SiJira, SiSlack } from "react-icons/si";
import {
  type WorkflowInstanceStatus,
  getWorkflowInstanceBadgeVariant,
  getWorkflowInstanceLabel,
} from "@shared/status-enums";
import { useWorkflowInstances } from "@/lib/workflowUtils";

type WorkflowCategory =
  | "all"
  | "vendor"
  | "dsar"
  | "breach"
  | "audit"
  | "training"
  | "consent"
  | "risk"
  | "compliance"
  | "policy";
type TriggerType = "manual" | "scheduled" | "event" | "api";
type InstanceStatus = WorkflowInstanceStatus;

interface WorkflowStep {
  id: string;
  name: string;
  type: string;
  description: string;
  assigneeRole: string;
  slaHours: number;
}

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: WorkflowCategory;
  triggerType: TriggerType;
  estimatedDuration: string;
  steps: WorkflowStep[];
}

interface DeployedWorkflow {
  id: string;
  name: string;
  templateId: string;
  category: WorkflowCategory;
  triggerType: TriggerType;
  status: "active" | "inactive";
  createdAt: string;
  stepCount: number;
}

interface WorkflowInstance {
  id: string;
  workflowId: string;
  workflowName: string;
  startedAt: string;
  status: InstanceStatus;
  currentStep: number;
  totalSteps: number;
  assignedTo: string;
}

interface WorkflowAnalytics {
  totalExecutions: number;
  completionRate: number;
  avgDurationHours: number;
  slaBreaches: number;
  executionsByWorkflow: { name: string; count: number }[];
  completionTrend: { date: string; completed: number; failed: number }[];
}

const categoryConfig: Record<
  WorkflowCategory,
  { icon: typeof Workflow; color: string; label: string }
> = {
  all: { icon: LayoutGrid, color: "from-gray-500 to-gray-600", label: "All" },
  vendor: { icon: Building2, color: "from-amber-500 to-amber-600", label: "Vendor" },
  dsar: { icon: FileText, color: "from-blue-500 to-blue-600", label: "DSAR" },
  breach: { icon: AlertTriangle, color: "from-red-500 to-red-600", label: "Breach" },
  audit: { icon: ClipboardList, color: "from-purple-500 to-purple-600", label: "Audit" },
  training: { icon: BookOpen, color: "from-green-500 to-green-600", label: "Training" },
  consent: { icon: UserCheck, color: "from-cyan-500 to-cyan-600", label: "Consent" },
  risk: { icon: Target, color: "from-orange-500 to-orange-600", label: "Risk" },
  compliance: { icon: ShieldCheck, color: "from-indigo-500 to-indigo-600", label: "Compliance" },
  policy: { icon: Scale, color: "from-pink-500 to-pink-600", label: "Policy" },
};

const triggerConfig: Record<TriggerType, { icon: typeof Zap; label: string }> = {
  manual: { icon: Play, label: "Manual" },
  scheduled: { icon: Calendar, label: "Scheduled" },
  event: { icon: Zap, label: "Event-Driven" },
  api: { icon: Settings, label: "API Trigger" },
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  gradient = "from-cyan-500/10 to-cyan-600/5",
  testId,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: typeof Workflow;
  trend?: string;
  gradient?: string;
  testId?: string;
}) {
  return (
    <Card
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} border-border/50`}
      data-testid={testId}
    >
      {" "}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
        {" "}
        <Icon className="w-full h-full" />{" "}
      </div>{" "}
      <CardHeader className="pb-2">
        {" "}
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          {" "}
          <Icon className="h-4 w-4" /> {title}
        </CardTitle>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="flex items-end gap-2">
          {" "}
          <span className="text-3xl font-bold" data-testid={testId ? `${testId}-value` : undefined}>
            {value}
          </span>{" "}
          {trend && (
            <Badge
              variant="secondary"
              className="mb-1 text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
            >
              {" "}
              <TrendingUp className="h-3 w-3 mr-1" /> {trend}
            </Badge>
          )}
        </div>{" "}
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function TemplateCard({
  template,
  onDeploy,
}: {
  template: WorkflowTemplate;
  onDeploy: (template: WorkflowTemplate) => void;
}) {
  const config = categoryConfig[template.category] || categoryConfig.all;
  const TriggerIcon = triggerConfig[template.triggerType]?.icon || Zap;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
    >
      {" "}
      <Card
        className="h-full flex flex-col hover-elevate"
        data-testid={`card-template-${template.id}`}
      >
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-start justify-between gap-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <div className={`p-2 rounded-md bg-gradient-to-br ${config.color} text-white`}>
                {" "}
                <config.icon className="h-4 w-4" />{" "}
              </div>{" "}
              <Badge variant="outline" className="text-xs">
                {config.label}
              </Badge>{" "}
            </div>{" "}
            <Badge variant="secondary" className="text-xs flex items-center gap-1">
              {" "}
              <TriggerIcon className="h-3 w-3" /> {triggerConfig[template.triggerType]?.label}
            </Badge>{" "}
          </div>{" "}
          <CardTitle className="text-base mt-3">{template.name}</CardTitle>{" "}
          <CardDescription className="text-xs line-clamp-2">
            {template.description}
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="flex-1 flex flex-col justify-end pt-0">
          {" "}
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
            {" "}
            <div className="flex items-center gap-1">
              {" "}
              <Clock className="h-3 w-3" /> {template.estimatedDuration}
            </div>{" "}
            <div className="flex items-center gap-1">
              {" "}
              <List className="h-3 w-3" /> {template.steps.length} steps
            </div>{" "}
          </div>{" "}
          <Button
            size="sm"
            className="w-full"
            onClick={() => onDeploy(template)}
            data-testid={`button-deploy-${template.id}`}
          >
            {" "}
            <Zap className="h-3 w-3 mr-2" /> Deploy
          </Button>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </motion.div>
  );
}

function DeployDialog({
  template,
  open,
  onOpenChange,
}: {
  template: WorkflowTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [triggerType, setTriggerType] = useState<TriggerType>("manual");
  const { toast } = useToast();

  const deployMutation = useMutation({
    mutationFn: async (data: {
      templateId: string;
      name: string;
      description: string;
      category: WorkflowCategory;
      triggerType: TriggerType;
      triggerConfig: Record<string, unknown>;
      steps: WorkflowStep[];
    }) => {
      return apiRequest("POST", "/api/workflows/definitions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/definitions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/templates"] });
      toast({
        title: "Workflow deployed successfully",
        description: `${name || template?.name}is now active`,
      });
      setName("");
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Deployment failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeploy = () => {
    if (!template) return;
    const workflowName = name.trim() || template.name;
    deployMutation.mutate({
      templateId: template.id,
      name: workflowName,
      description: template.description,
      category: template.category,
      triggerType,
      triggerConfig: {},
      steps: template.steps,
    });
  };

  if (!template) return null;

  const config = categoryConfig[template.category] || categoryConfig.all;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="max-w-lg" data-testid="dialog-deploy-workflow">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle className="flex items-center gap-2">
            {" "}
            <div className={`p-2 rounded-md bg-gradient-to-br ${config.color} text-white`}>
              {" "}
              <config.icon className="h-4 w-4" />{" "}
            </div>{" "}
            Deploy Workflow
          </DialogTitle>{" "}
          <DialogDescription>
            Configure and deploy this workflow template to your organization.
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4 py-4">
          {" "}
          <div className="p-3 rounded-md bg-muted/50">
            {" "}
            <div className="font-medium text-sm">{template.name}</div>{" "}
            <p className="text-xs text-muted-foreground mt-1">{template.description}</p>{" "}
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              {" "}
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {template.estimatedDuration}
              </span>{" "}
              <span className="flex items-center gap-1">
                <List className="h-3 w-3" />
                {template.steps.length} steps
              </span>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="workflow-name">Workflow Name</Label>{" "}
            <Input
              id="workflow-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={template.name}
              data-testid="input-workflow-name"
            />{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="trigger-type">Trigger Type</Label>{" "}
            <Select value={triggerType} onValueChange={(v) => setTriggerType(v as TriggerType)}>
              {" "}
              <SelectTrigger data-testid="select-trigger-type">
                {" "}
                <SelectValue placeholder="Select trigger type" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="manual">Manual Start</SelectItem>{" "}
                <SelectItem value="scheduled">Scheduled</SelectItem>{" "}
                <SelectItem value="event">Event-Driven</SelectItem>{" "}
                <SelectItem value="api">API Trigger</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-deploy"
          >
            Cancel
          </Button>{" "}
          <Button
            onClick={handleDeploy}
            disabled={deployMutation.isPending}
            data-testid="button-confirm-deploy"
          >
            {" "}
            {deployMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Zap className="h-4 w-4 mr-2" />
            )}
            Deploy Workflow
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function TemplatesTab() {
  const [selectedCategory, setSelectedCategory] = useState<WorkflowCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deployTemplate, setDeployTemplate] = useState<WorkflowTemplate | null>(null);

  const queryParams = new URLSearchParams();
  if (selectedCategory !== "all") queryParams.set("category", selectedCategory);
  if (searchQuery) queryParams.set("search", searchQuery);
  const queryString = queryParams.toString();
  const fullUrl = queryString
    ? `/api/workflows/templates?${queryString}`
    : "/api/workflows/templates";

  const {
    data: templatesData,
    isLoading,
    isError,
  } = useQuery<{ templates: WorkflowTemplate[]; total: number }>({
    queryKey: [fullUrl],
  });

  const templates = Array.isArray(templatesData?.templates) ? templatesData.templates : [];
  const filteredTemplates = templates;

  const categories: WorkflowCategory[] = [
    "all",
    "vendor",
    "dsar",
    "breach",
    "audit",
    "training",
    "consent",
    "risk",
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {" "}
        <Skeleton className="h-10 w-full" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {" "}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        {" "}
        <div className="flex flex-wrap gap-2">
          {" "}
          {categories.map((cat) => {
            const config = categoryConfig[cat];
            return (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
                className="gap-1"
                data-testid={`button-filter-${cat}`}
              >
                {" "}
                <config.icon className="h-3 w-3" /> {config.label}
              </Button>
            );
          })}
        </div>{" "}
        <div className="relative w-full md:w-64">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-templates"
          />{" "}
        </div>{" "}
      </div>{" "}
      <AnimatePresence mode="popLayout">
        {" "}
        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" layout>
          {" "}
          {filteredTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} onDeploy={setDeployTemplate} />
          ))}
        </motion.div>{" "}
      </AnimatePresence>{" "}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {" "}
          <Workflow className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
          <p>No templates found matching your criteria.</p>{" "}
        </div>
      )}
      <DeployDialog
        template={deployTemplate}
        open={!!deployTemplate}
        onOpenChange={(open) => !open && setDeployTemplate(null)}
      />{" "}
    </div>
  );
}

function MyWorkflowsTab() {
  const { toast } = useToast();
  const [viewWorkflow, setViewWorkflow] = useState<DeployedWorkflow | null>(null);
  const { data, isLoading, isError } = useQuery<{ definitions: DeployedWorkflow[]; total: number }>(
    {
      queryKey: ["/api/workflows/definitions"],
    },
  );
  const workflows = Array.isArray(data?.definitions) ? data.definitions : [];

  const startWorkflowMutation = useMutation({
    mutationFn: async (workflowId: string) => {
      return apiRequest("POST", `/api/workflows/instances`, { workflowId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/instances"] });
      toast({ title: "Workflow started", description: "A new workflow instance created." });
    },
    onError: (error) => {
      toast({
        title: "Failed to start workflow",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "inactive" }) => {
      return apiRequest("PATCH", `/api/workflows/definitions/${id}`, { status });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/definitions"] });
      toast({
        title: "Workflow updated",
        description: `Workflow is now${variables.status}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <Skeleton className="h-64" />;
  }

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div className="text-sm text-muted-foreground">
          {workflows.length} deployed workflows
        </div>{" "}
        <Button variant="outline" disabled data-testid="button-create-custom">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Create Custom Workflow
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Name</TableHead> <TableHead>Category</TableHead>{" "}
              <TableHead>Trigger</TableHead> <TableHead>Status</TableHead>{" "}
              <TableHead>Created</TableHead>{" "}
              <TableHead className="text-right">Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {workflows.map((workflow) => {
              const config = categoryConfig[workflow.category] || categoryConfig.all;
              const TriggerIcon = triggerConfig[workflow.triggerType]?.icon || Zap;
              return (
                <TableRow key={workflow.id} data-testid={`row-workflow-${workflow.id}`}>
                  {" "}
                  <TableCell className="font-medium">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <div className={`p-1.5 rounded bg-gradient-to-br ${config.color} text-white`}>
                        {" "}
                        <config.icon className="h-3 w-3" />{" "}
                      </div>{" "}
                      {workflow.name}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge variant="outline">{config.label}</Badge>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      {" "}
                      <TriggerIcon className="h-3 w-3" />{" "}
                      {triggerConfig[workflow.triggerType]?.label}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge variant={workflow.status === "active" ? "default" : "secondary"}>
                      {" "}
                      {workflow.status === "active" ? (
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                      ) : (
                        <Pause className="h-3 w-3 mr-1" />
                      )}
                      {workflow.status === "active" ? "Active" : "Inactive"}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell className="text-sm text-muted-foreground">
                    {" "}
                    {new Date(workflow.createdAt).toLocaleDateString()}
                  </TableCell>{" "}
                  <TableCell className="text-right">
                    {" "}
                    <div className="flex items-center justify-end gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setViewWorkflow(workflow)}
                        data-testid={`button-edit-${workflow.id}`}
                      >
                        {" "}
                        <Edit className="h-4 w-4" />{" "}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setViewWorkflow(workflow)}
                        data-testid={`button-view-${workflow.id}`}
                      >
                        {" "}
                        <Eye className="h-4 w-4" />{" "}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          toggleMutation.mutate({
                            id: workflow.id,
                            status: workflow.status === "active" ? "inactive" : "active",
                          })
                        }
                        data-testid={`button-toggle-${workflow.id}`}
                      >
                        {" "}
                        {workflow.status === "active" ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => startWorkflowMutation.mutate(workflow.id)}
                        disabled={startWorkflowMutation.isPending}
                        data-testid={`button-start-${workflow.id}`}
                      >
                        {" "}
                        {startWorkflowMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Zap className="h-4 w-4" />
                        )}
                      </Button>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              );
            })}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      {workflows.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {" "}
          <List className="h-12 w-12 mx-auto mb-4 opacity-50" /> <p>No deployed workflows yet.</p>{" "}
          <p className="text-sm">Deploy a template to get started.</p>{" "}
        </div>
      )}
      <Dialog open={!!viewWorkflow} onOpenChange={(open) => !open && setViewWorkflow(null)}>
        {" "}
        <DialogContent className="sm:max-w-2xl" data-testid="dialog-workflow-details">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              {viewWorkflow && (
                <>
                  {" "}
                  <div
                    className={`p-2 rounded bg-gradient-to-br ${categoryConfig[viewWorkflow.category]?.color || categoryConfig.all.color} text-white`}
                  >
                    {" "}
                    {(() => {
                      const Icon = categoryConfig[viewWorkflow.category]?.icon || Workflow;
                      return <Icon className="h-4 w-4" />;
                    })()}
                  </div>{" "}
                  {viewWorkflow.name}
                </>
              )}
            </DialogTitle>{" "}
            <DialogDescription> Review workflow configuration and steps</DialogDescription>{" "}
          </DialogHeader>{" "}
          {viewWorkflow && (
            <div className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Category</Label>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge variant="outline">
                      {categoryConfig[viewWorkflow.category]?.label || "General"}
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Trigger Type</Label>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {(() => {
                      const TriggerIcon = triggerConfig[viewWorkflow.triggerType]?.icon || Zap;
                      return <TriggerIcon className="h-4 w-4 text-muted-foreground" />;
                    })()}
                    <span className="text-sm">
                      {triggerConfig[viewWorkflow.triggerType]?.label || "Manual"}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Status</Label>{" "}
                  <Badge variant={viewWorkflow.status === "active" ? "default" : "secondary"}>
                    {" "}
                    {viewWorkflow.status === "active" ? (
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                    ) : (
                      <Pause className="h-3 w-3 mr-1" />
                    )}
                    {viewWorkflow.status === "active" ? "Active" : "Inactive"}
                  </Badge>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Created</Label>{" "}
                  <div className="text-sm">
                    {new Date(viewWorkflow.createdAt).toLocaleDateString()}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label className="text-xs text-muted-foreground">Workflow Steps</Label>{" "}
                <div className="border rounded-md p-4 bg-muted/30">
                  {" "}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {" "}
                    <GitBranch className="h-4 w-4" />{" "}
                    <span>{viewWorkflow.stepCount} steps configured</span>{" "}
                  </div>{" "}
                  <p className="text-xs text-muted-foreground mt-2">
                    Use the Designer tab to view
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label className="text-xs text-muted-foreground">Quick Actions</Label>{" "}
                <div className="flex flex-wrap gap-2">
                  {" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toggleMutation.mutate({
                        id: viewWorkflow.id,
                        status: viewWorkflow.status === "active" ? "inactive" : "active",
                      });
                      setViewWorkflow(null);
                    }}
                    data-testid="button-toggle-status-dialog"
                  >
                    {" "}
                    {viewWorkflow.status === "active" ? (
                      <Pause className="h-4 w-4 mr-2" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    {viewWorkflow.status === "active" ? "Deactivate" : "Activate"}
                  </Button>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      startWorkflowMutation.mutate(viewWorkflow.id);
                      setViewWorkflow(null);
                    }}
                    disabled={startWorkflowMutation.isPending}
                    data-testid="button-run-workflow-dialog"
                  >
                    {" "}
                    {startWorkflowMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Zap className="h-4 w-4 mr-2" />
                    )}
                    Run Now
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setViewWorkflow(null)}
              data-testid="button-close-workflow-dialog"
            >
              {" "}
              Close
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function RunningTab() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<InstanceStatus | "all">("all");
  const [viewInstance, setViewInstance] = useState<WorkflowInstance | null>(null);

  const queryParams = new URLSearchParams();
  if (statusFilter !== "all") queryParams.set("status", statusFilter);
  const queryString = queryParams.toString();
  const fullUrl = queryString
    ? `/api/workflows/instances?${queryString}`
    : "/api/workflows/instances";

  const {
    data: instancesData,
    isLoading,
    isError,
  } = useQuery<{ instances: WorkflowInstance[]; total: number }>({
    queryKey: [fullUrl],
  });

  const instances = Array.isArray(instancesData?.instances) ? instancesData.instances : [];
  const filteredInstances = instances;

  const advanceMutation = useMutation({
    mutationFn: async (instanceId: string) => {
      return apiRequest("POST", `/api/workflows/instances/${instanceId}/advance`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/instances"] });
      toast({ title: "Step advanced", description: "Workflow moved to the next step." });
    },
    onError: (error) => {
      toast({
        title: "Failed to advance",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (instanceId: string) => {
      return apiRequest("POST", `/api/workflows/instances/${instanceId}/cancel`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/instances"] });
      toast({ title: "Workflow cancelled", description: "The workflow instance cancelled." });
    },
    onError: (error) => {
      toast({
        title: "Failed to cancel",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <Skeleton className="h-64" />;
  }

  const statuses: (InstanceStatus | "all")[] = [
    "all",
    "pending",
    "in_progress",
    "completed",
    "failed",
    "cancelled",
  ];

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex flex-wrap gap-2">
        {" "}
        {statuses.map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(status)}
            data-testid={`button-filter-status-${status}`}
          >
            {" "}
            {status === "all" ? "All" : getWorkflowInstanceLabel(status as WorkflowInstanceStatus)}
          </Button>
        ))}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Workflow</TableHead> <TableHead>Started</TableHead>{" "}
              <TableHead>Status</TableHead> <TableHead>Progress</TableHead>{" "}
              <TableHead>Assigned To</TableHead>{" "}
              <TableHead className="text-right">Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {filteredInstances.map((instance) => {
              const statusVariant = getWorkflowInstanceBadgeVariant(instance.status);
              const statusLabel = getWorkflowInstanceLabel(instance.status);
              const progressPercent = (instance.currentStep / instance.totalSteps) * 100;
              return (
                <TableRow key={instance.id} data-testid={`row-instance-${instance.id}`}>
                  {" "}
                  <TableCell className="font-medium">{instance.workflowName}</TableCell>{" "}
                  <TableCell className="text-sm text-muted-foreground">
                    {" "}
                    {new Date(instance.startedAt).toLocaleString()}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge variant={statusVariant}>
                      {" "}
                      {instance.status === "in_progress" && (
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                      )}
                      {instance.status === "completed" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                      {instance.status === "failed" && <XCircle className="h-3 w-3 mr-1" />}
                      {instance.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                      {statusLabel}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-2 min-w-[120px]">
                      {" "}
                      <Progress value={progressPercent} className="h-2 flex-1" />{" "}
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {" "}
                        {instance.currentStep}/{instance.totalSteps}
                      </span>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Users className="h-3 w-3 text-muted-foreground" />{" "}
                      <span className="text-sm">{instance.assignedTo}</span>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell className="text-right">
                    {" "}
                    <div className="flex items-center justify-end gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setViewInstance(instance)}
                        data-testid={`button-view-instance-${instance.id}`}
                      >
                        {" "}
                        <Eye className="h-4 w-4" />{" "}
                      </Button>{" "}
                      {instance.status === "in_progress" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => advanceMutation.mutate(instance.id)}
                          disabled={advanceMutation.isPending}
                          data-testid={`button-advance-${instance.id}`}
                        >
                          {" "}
                          {advanceMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <ArrowRight className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                      {(instance.status === "pending" || instance.status === "in_progress") && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => cancelMutation.mutate(instance.id)}
                          disabled={cancelMutation.isPending}
                          data-testid={`button-cancel-${instance.id}`}
                        >
                          {" "}
                          {cancelMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              );
            })}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      {filteredInstances.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {" "}
          <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
          <p>No workflow instances match the current filter.</p>{" "}
        </div>
      )}
      <Dialog open={!!viewInstance} onOpenChange={(open) => !open && setViewInstance(null)}>
        {" "}
        <DialogContent className="sm:max-w-2xl" data-testid="dialog-instance-details">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              {viewInstance && (
                <>
                  {" "}
                  <Activity className="h-5 w-5" /> {viewInstance.workflowName}
                </>
              )}
            </DialogTitle>{" "}
            <DialogDescription> Workflow instance details and progress</DialogDescription>{" "}
          </DialogHeader>{" "}
          {viewInstance && (
            <div className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Status</Label>{" "}
                  <Badge variant={getWorkflowInstanceBadgeVariant(viewInstance.status)}>
                    {" "}
                    {getWorkflowInstanceLabel(viewInstance.status)}
                  </Badge>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Started At</Label>{" "}
                  <p className="text-sm font-medium">
                    {new Date(viewInstance.startedAt).toLocaleString()}
                  </p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Assigned To</Label>{" "}
                  <p className="text-sm font-medium">{viewInstance.assignedTo}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Progress</Label>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Progress
                      value={(viewInstance.currentStep / viewInstance.totalSteps) * 100}
                      className="h-2 flex-1"
                    />{" "}
                    <span className="text-sm font-medium">
                      {viewInstance.currentStep}/{viewInstance.totalSteps}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {viewInstance.completedAt && (
                <div className="space-y-1">
                  {" "}
                  <Label className="text-xs text-muted-foreground">Completed At</Label>{" "}
                  <p className="text-sm font-medium">
                    {new Date(viewInstance.completedAt).toLocaleString()}
                  </p>{" "}
                </div>
              )}
              <div className="space-y-2">
                {" "}
                <Label className="text-xs text-muted-foreground">Quick Actions</Label>{" "}
                <div className="flex flex-wrap gap-2">
                  {" "}
                  {viewInstance.status === "in_progress" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        advanceMutation.mutate(viewInstance.id);
                        setViewInstance(null);
                      }}
                      disabled={advanceMutation.isPending}
                      data-testid="button-advance-dialog"
                    >
                      {" "}
                      <ArrowRight className="h-4 w-4 mr-2" /> Advance to Next Step
                    </Button>
                  )}
                  {(viewInstance.status === "pending" || viewInstance.status === "in_progress") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        cancelMutation.mutate(viewInstance.id);
                        setViewInstance(null);
                      }}
                      disabled={cancelMutation.isPending}
                      data-testid="button-cancel-dialog"
                    >
                      {" "}
                      <XCircle className="h-4 w-4 mr-2" /> Cancel Workflow
                    </Button>
                  )}
                </div>{" "}
              </div>{" "}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setViewInstance(null)}
              data-testid="button-close-instance-dialog"
            >
              {" "}
              Close
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function DesignerTab() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<DeployedWorkflow | null>(null);
  const [steps, setSteps] = useState<DesignerStep[]>([]);
  const [showCloneDialog, setShowCloneDialog] = useState(false);
  const [cloneName, setCloneName] = useState("");
  const { toast } = useToast();

  const {
    data: workflowsData,
    isLoading,
    isError,
  } = useQuery<{ definitions: DeployedWorkflow[]; total: number }>({
    queryKey: ["/api/workflows/definitions"],
  });
  const workflows = Array.isArray(workflowsData?.definitions) ? workflowsData.definitions : [];

  const saveMutation = useMutation({
    mutationFn: async (data: { id: string; steps: DesignerStep[] }) => {
      return apiRequest("PATCH", `/api/workflows/definitions/${data.id}`, { steps: data.steps });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/definitions"] });
      toast({ title: "Workflow saved", description: "Your changes saved." });
    },
    onError: (error) => {
      toast({
        title: "Save failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const cloneMutation = useMutation({
    mutationFn: async (data: { templateId: string; name: string; steps: DesignerStep[] }) => {
      return apiRequest("POST", "/api/workflows/definitions", {
        templateId: data.templateId,
        name: data.name,
        description: `Cloned from${selectedWorkflow?.name}`,
        category: selectedWorkflow?.category || "vendor",
        triggerType: selectedWorkflow?.triggerType || "manual",
        triggerConfig: {},
        steps: data.steps,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/definitions"] });
      toast({ title: "Workflow cloned", description: `${cloneName}created` });
      setShowCloneDialog(false);
      setCloneName("");
    },
    onError: (error) => {
      toast({
        title: "Clone failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleWorkflowSelect = (workflow: DeployedWorkflow) => {
    setSelectedWorkflow(workflow);
    const defaultSteps: DesignerStep[] = [
      {
        id: "step-1",
        name: "Initial Review",
        type: "task",
        description: "Review incoming request",
        assigneeRole: "privacy_officer",
        slaHours: 24,
        order: 0,
        x: 100,
        y: 100,
        config: { required: true },
      },
      {
        id: "step-2",
        name: "Approval",
        type: "approval",
        description: "Approve or reject",
        assigneeRole: "legal_counsel",
        slaHours: 48,
        order: 1,
        x: 350,
        y: 100,
        config: { approvers: ["legal_counsel"] },
      },
      {
        id: "step-3",
        name: "Notify Stakeholders",
        type: "notification",
        description: "Send notification",
        assigneeRole: "compliance_team",
        slaHours: 4,
        order: 2,
        x: 600,
        y: 100,
        config: { notificationTemplate: "stakeholder-notification" },
      },
    ];
    setSteps(defaultSteps);
  };

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <Label>Select Workflow:</Label>{" "}
          <Select
            value={selectedWorkflow?.id || ""}
            onValueChange={(id) => {
              const wf = workflows.find((w) => w.id === id);
              if (wf) handleWorkflowSelect(wf);
            }}
          >
            {" "}
            <SelectTrigger className="w-64" data-testid="select-workflow-designer">
              {" "}
              <SelectValue placeholder="Choose a workflow to edit" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              {workflows.map((wf) => (
                <SelectItem key={wf.id} value={wf.id}>
                  {wf.name}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        {selectedWorkflow && (
          <div className="flex items-center gap-2">
            {" "}
            <Button
              variant="outline"
              onClick={() => setShowCloneDialog(true)}
              data-testid="button-clone-workflow"
            >
              {" "}
              <Copy className="h-4 w-4 mr-2" /> Clone
            </Button>{" "}
            <Button
              onClick={() => saveMutation.mutate({ id: selectedWorkflow.id, steps })}
              disabled={saveMutation.isPending}
              data-testid="button-save-workflow"
            >
              {" "}
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>{" "}
          </div>
        )}
      </div>{" "}
      {selectedWorkflow ? (
        <WorkflowDesigner initialSteps={steps} onChange={setSteps} readOnly={false} />
      ) : (
        <Card className="py-16">
          {" "}
          <div className="text-center text-muted-foreground">
            {" "}
            <PenTool className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
            <p className="font-medium">Visual Workflow Designer</p>{" "}
            <p className="text-sm mt-1">Select a workflow above to start editing</p>{" "}
          </div>{" "}
        </Card>
      )}
      <Dialog open={showCloneDialog} onOpenChange={setShowCloneDialog}>
        {" "}
        <DialogContent data-testid="dialog-clone-workflow">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Clone Workflow</DialogTitle>{" "}
            <DialogDescription>
              Create a copy of this workflow with a new name
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="py-4">
            {" "}
            <Label htmlFor="clone-name">New Workflow Name</Label>{" "}
            <Input
              id="clone-name"
              value={cloneName}
              onChange={(e) => setCloneName(e.target.value)}
              placeholder={`${selectedWorkflow?.name} (Copy)`}
              className="mt-2"
              data-testid="input-clone-name"
            />{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setShowCloneDialog(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={() =>
                cloneMutation.mutate({
                  templateId: selectedWorkflow?.templateId || "custom",
                  name: cloneName || `${selectedWorkflow?.name} (Copy)`,
                  steps,
                })
              }
              disabled={cloneMutation.isPending}
              data-testid="button-confirm-clone"
            >
              {" "}
              {cloneMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Copy className="h-4 w-4 mr-2" />
              )}
              Clone Workflow
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function DashboardTab() {
  const { instances, isLoading } = useWorkflowInstances();
  const { toast } = useToast();

  const handleStatusChange = (id: string, status: InstanceStatus) => {
    toast({
      title: "Status Updated",
      description: `Workflow instance status changed to${status}`,
    });
    queryClient.invalidateQueries({ queryKey: ["/api/workflows/instances"] });
  };

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <WorkflowProgressDashboard
      workflowInstances={instances}
      onStatusChange={(id, status) => handleStatusChange(id, status as InstanceStatus)}
    />
  );
}

function TriggersTab() {
  const [showAddTrigger, setShowAddTrigger] = useState(false);
  const [selectedDefinition, setSelectedDefinition] = useState<string>("");
  const [triggerType, setTriggerType] = useState<"scheduled" | "event" | "api">("scheduled");
  const [triggerConfig, setTriggerConfig] = useState({
    schedule: "0 9 * * 1",
    eventType: "",
    webhookUrl: "",
  });
  const { toast } = useToast();

  const { data: workflowsResponse } = useQuery<{ definitions: DeployedWorkflow[]; total: number }>({
    queryKey: ["/api/workflows/definitions"],
  });
  const workflows = Array.isArray(workflowsResponse?.definitions)
    ? workflowsResponse.definitions
    : [];

  const {
    data: triggersData,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/workflows/triggers"],
  });
  const triggers = Array.isArray(triggersData) ? triggersData : [];

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/workflows/triggers", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/triggers"] });
      toast({ title: "Trigger created", description: "Automation trigger has been configured." });
      setShowAddTrigger(false);
    },
    onError: (error) => {
      toast({
        title: "Creation failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/workflows/triggers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/triggers"] });
      toast({ title: "Trigger deleted" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/workflows/triggers/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows/triggers"] });
    },
  });

  const handleCreateTrigger = () => {
    createMutation.mutate({
      workflowDefinitionId: parseInt(selectedDefinition),
      triggerType: triggerType,
      triggerConfig: triggerConfig,
      scheduleCron: triggerType === "scheduled" ? triggerConfig.schedule : null,
      eventType: triggerType === "event" ? triggerConfig.eventType : null,
      webhookUrl: triggerType === "api" ? triggerConfig.webhookUrl : null,
      isActive: true,
    });
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Automation Triggers</h3>{" "}
          <p className="text-sm text-muted-foreground">
            Configure when workflows should start automatically
          </p>{" "}
        </div>{" "}
        <Button onClick={() => setShowAddTrigger(true)} data-testid="button-add-trigger">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Add Trigger
        </Button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardTitle className="text-sm flex items-center gap-2">
              {" "}
              <Calendar className="h-4 w-4 text-blue-500" /> Scheduled
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <p className="text-2xl font-bold">
              {triggers.filter((t) => t.trigger_type === "scheduled").length}
            </p>{" "}
            <p className="text-xs text-muted-foreground">Cron-based triggers</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardTitle className="text-sm flex items-center gap-2">
              {" "}
              <Zap className="h-4 w-4 text-purple-500" /> Event-Driven
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <p className="text-2xl font-bold">
              {triggers.filter((t) => t.trigger_type === "event").length}
            </p>{" "}
            <p className="text-xs text-muted-foreground">System event triggers</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardTitle className="text-sm flex items-center gap-2">
              {" "}
              <Link2 className="h-4 w-4 text-green-500" /> API/Webhook
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <p className="text-2xl font-bold">
              {triggers.filter((t) => t.trigger_type === "api").length}
            </p>{" "}
            <p className="text-xs text-muted-foreground">External API triggers</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Workflow</TableHead> <TableHead>Type</TableHead>{" "}
              <TableHead>Configuration</TableHead> <TableHead>Status</TableHead>{" "}
              <TableHead>Last Triggered</TableHead>{" "}
              <TableHead className="text-right">Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {triggers.map((trigger) => (
              <TableRow key={trigger.id} data-testid={`row-trigger-${trigger.id}`}>
                {" "}
                <TableCell className="font-medium">
                  {" "}
                  {workflows.find((w) => w.id === String(trigger.workflow_definition_id))?.name ||
                    `Workflow #${trigger.workflow_definition_id}`}
                </TableCell>{" "}
                <TableCell>
                  {" "}
                  <Badge variant="outline" className="capitalize">
                    {trigger.trigger_type}
                  </Badge>{" "}
                </TableCell>{" "}
                <TableCell className="text-sm text-muted-foreground">
                  {" "}
                  {trigger.trigger_type === "scheduled" && trigger.schedule_cron}
                  {trigger.trigger_type === "event" && trigger.event_type}
                  {trigger.trigger_type === "api" && "Webhook endpoint"}
                </TableCell>{" "}
                <TableCell>
                  {" "}
                  <Switch
                    checked={trigger.is_active}
                    onCheckedChange={(checked) =>
                      toggleMutation.mutate({ id: trigger.id, isActive: checked })
                    }
                    data-testid={`switch-trigger-${trigger.id}`}
                  />{" "}
                </TableCell>{" "}
                <TableCell className="text-sm text-muted-foreground">
                  {" "}
                  {trigger.last_triggered_at
                    ? new Date(trigger.last_triggered_at).toLocaleString()
                    : "Never"}
                </TableCell>{" "}
                <TableCell className="text-right">
                  {" "}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(trigger.id)}
                    data-testid={`button-delete-trigger-${trigger.id}`}
                  >
                    {" "}
                    <Trash2 className="h-4 w-4" />{" "}
                  </Button>{" "}
                </TableCell>{" "}
              </TableRow>
            ))}
            {triggers.length === 0 && (
              <TableRow>
                {" "}
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  {" "}
                  No automation triggers configured yet.
                </TableCell>{" "}
              </TableRow>
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Dialog open={showAddTrigger} onOpenChange={setShowAddTrigger}>
        {" "}
        <DialogContent className="max-w-lg" data-testid="dialog-add-trigger">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Automation Trigger</DialogTitle>{" "}
            <DialogDescription>
              Configure when this workflow should start automatically
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Workflow</Label>{" "}
              <Select value={selectedDefinition} onValueChange={setSelectedDefinition}>
                {" "}
                <SelectTrigger data-testid="select-trigger-workflow">
                  {" "}
                  <SelectValue placeholder="Select workflow" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {workflows.map((wf) => (
                    <SelectItem key={wf.id} value={wf.id}>
                      {wf.name}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Trigger Type</Label>{" "}
              <Select value={triggerType} onValueChange={(v) => setTriggerType(v as any)}>
                {" "}
                <SelectTrigger data-testid="select-trigger-type">
                  {" "}
                  <SelectValue />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="scheduled">Scheduled (Cron)</SelectItem>{" "}
                  <SelectItem value="event">Event-Driven</SelectItem>{" "}
                  <SelectItem value="api">API/Webhook</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            {triggerType === "scheduled" && (
              <div className="space-y-2">
                {" "}
                <Label>Cron Schedule</Label>{" "}
                <Input
                  value={triggerConfig.schedule}
                  onChange={(e) => setTriggerConfig({ ...triggerConfig, schedule: e.target.value })}
                  placeholder="0 9 * * 1"
                  data-testid="input-cron-schedule"
                />{" "}
                <p className="text-xs text-muted-foreground">
                  Example: "0 9 * * 1" = Every Monday at 9am
                </p>{" "}
              </div>
            )}
            {triggerType === "event" && (
              <div className="space-y-2">
                {" "}
                <Label>Event Type</Label>{" "}
                <Select
                  value={triggerConfig.eventType}
                  onValueChange={(v) => setTriggerConfig({ ...triggerConfig, eventType: v })}
                >
                  {" "}
                  <SelectTrigger data-testid="select-event-type">
                    {" "}
                    <SelectValue placeholder="Select event" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="vendor.created">Vendor Created</SelectItem>{" "}
                    <SelectItem value="dsar.received">DSAR Received</SelectItem>{" "}
                    <SelectItem value="breach.detected">Breach Detected</SelectItem>{" "}
                    <SelectItem value="consent.updated">Consent Updated</SelectItem>{" "}
                    <SelectItem value="policy.expiring">Policy Expiring</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>
            )}
            {triggerType === "api" && (
              <div className="space-y-2">
                {" "}
                <Label>Webhook URL (generated)</Label>{" "}
                <div className="flex gap-2">
                  {" "}
                  <Input
                    value={`${window.location.origin}/api/webhooks/workflow-trigger/${selectedDefinition || "..."}`}
                    readOnly
                    className="font-mono text-sm"
                    data-testid="input-webhook-url"
                  />{" "}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/api/webhooks/workflow-trigger/${selectedDefinition}`,
                      );
                      toast({ title: "Copied to clipboard" });
                    }}
                  >
                    {" "}
                    <Copy className="h-4 w-4" />{" "}
                  </Button>{" "}
                </div>{" "}
              </div>
            )}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setShowAddTrigger(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={handleCreateTrigger}
              disabled={!selectedDefinition || createMutation.isPending}
              data-testid="button-confirm-add-trigger"
            >
              {" "}
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Zap className="h-4 w-4 mr-2" />
              )}
              Create Trigger
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function ConnectorsTab() {
  const [showAddConnector, setShowAddConnector] = useState(false);
  const [connectorType, setConnectorType] = useState<string>("jira");
  const [connectorName, setConnectorName] = useState("");
  const [connectorConfig, setConnectorConfig] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const {
    data: connectors = [],
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/integrations/connectors"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/integrations/connectors", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/connectors"] });
      toast({ title: "Connector added", description: "Integration has been configured." });
      setShowAddConnector(false);
      setConnectorName("");
      setConnectorConfig({});
    },
    onError: (error) => {
      toast({
        title: "Failed to add connector",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const testMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("POST", `/api/integrations/connectors/${id}/test`);
    },
    onSuccess: () => {
      toast({ title: "Connection successful", description: "The connector is working correctly." });
    },
    onError: () => {
      toast({
        title: "Connection failed",
        description: "Could not connect to the service.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/integrations/connectors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/connectors"] });
      toast({ title: "Connector removed" });
    },
  });

  const connectorTypes = [
    {
      id: "jira",
      name: "Jira",
      icon: SiJira,
      color: "text-blue-500",
      description: "Sync tasks and issues",
    },
    {
      id: "servicenow",
      name: "ServiceNow",
      icon: Server,
      color: "text-green-600",
      description: "Incident management",
    },
    {
      id: "slack",
      name: "Slack",
      icon: SiSlack,
      color: "text-purple-500",
      description: "Notifications & alerts",
    },
    {
      id: "webhook",
      name: "Custom Webhook",
      icon: Link2,
      color: "text-orange-500",
      description: "HTTP POST requests",
    },
  ];

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Integration Connectors</h3>{" "}
          <p className="text-sm text-muted-foreground">
            Connect workflows to external tools and services
          </p>{" "}
        </div>{" "}
        <Button onClick={() => setShowAddConnector(true)} data-testid="button-add-connector">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Add Connector
        </Button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        {connectorTypes.map((type) => {
          const count = connectors.filter((c) => c.connector_type === type.id).length;
          const Icon = type.icon;
          return (
            <Card
              key={type.id}
              className="hover-elevate"
              data-testid={`card-connector-type-${type.id}`}
            >
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <CardTitle className="text-sm flex items-center gap-2">
                  {" "}
                  <Icon className={`h-5 w-5 ${type.color}`} /> {type.name}
                </CardTitle>{" "}
                <CardDescription className="text-xs">{type.description}</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <p className="text-2xl font-bold">{count}</p>{" "}
                <p className="text-xs text-muted-foreground">connected</p>{" "}
              </CardContent>{" "}
            </Card>
          );
        })}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Connector</TableHead> <TableHead>Type</TableHead>{" "}
              <TableHead>Status</TableHead> <TableHead>Last Sync</TableHead>{" "}
              <TableHead className="text-right">Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {connectors.map((connector) => {
              const typeInfo = connectorTypes.find((t) => t.id === connector.connector_type);
              const Icon = typeInfo?.icon || Link2;
              return (
                <TableRow key={connector.id} data-testid={`row-connector-${connector.id}`}>
                  {" "}
                  <TableCell className="font-medium">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Icon
                        className={`h-4 w-4 ${typeInfo?.color || "text-muted-foreground"}`}
                      />{" "}
                      {connector.name}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge variant="outline" className="capitalize">
                      {connector.connector_type}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge variant={connector.is_active ? "default" : "secondary"}>
                      {" "}
                      {connector.is_active ? "Active" : "Inactive"}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell className="text-sm text-muted-foreground">
                    {" "}
                    {connector.last_sync_at
                      ? new Date(connector.last_sync_at).toLocaleString()
                      : "Never"}
                  </TableCell>{" "}
                  <TableCell className="text-right">
                    {" "}
                    <div className="flex items-center justify-end gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => testMutation.mutate(connector.id)}
                        disabled={testMutation.isPending}
                        data-testid={`button-test-connector-${connector.id}`}
                      >
                        {" "}
                        <RefreshCw
                          className={`h-4 w-4 ${testMutation.isPending ? "animate-spin" : ""}`}
                        />{" "}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(connector.id)}
                        data-testid={`button-delete-connector-${connector.id}`}
                      >
                        {" "}
                        <Trash2 className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              );
            })}
            {connectors.length === 0 && (
              <TableRow>
                {" "}
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {" "}
                  No connectors configured yet. Add one to get started.
                </TableCell>{" "}
              </TableRow>
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      <Dialog open={showAddConnector} onOpenChange={setShowAddConnector}>
        {" "}
        <DialogContent className="max-w-lg" data-testid="dialog-add-connector">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Integration Connector</DialogTitle>{" "}
            <DialogDescription>Connect your workflow to an external service</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Connector Type</Label>{" "}
              <div className="grid grid-cols-2 gap-2">
                {" "}
                {connectorTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <Button
                      key={type.id}
                      variant={connectorType === type.id ? "default" : "outline"}
                      className="justify-start gap-2"
                      onClick={() => setConnectorType(type.id)}
                      data-testid={`button-select-connector-${type.id}`}
                    >
                      {" "}
                      <Icon
                        className={`h-4 w-4 ${connectorType === type.id ? "" : type.color}`}
                      />{" "}
                      {type.name}
                    </Button>
                  );
                })}
              </div>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Connection Name</Label>{" "}
              <Input
                value={connectorName}
                onChange={(e) => setConnectorName(e.target.value)}
                placeholder={`My ${connectorTypes.find((t) => t.id === connectorType)?.name} Connection`}
                data-testid="input-connector-name"
              />{" "}
            </div>{" "}
            {connectorType === "jira" && (
              <>
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Jira Base URL</Label>{" "}
                  <Input
                    value={connectorConfig.baseUrl || ""}
                    onChange={(e) =>
                      setConnectorConfig({ ...connectorConfig, baseUrl: e.target.value })
                    }
                    placeholder="https://yourcompany.atlassian.net"
                    data-testid="input-jira-url"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>API Token</Label>{" "}
                  <Input
                    type="password"
                    value={connectorConfig.apiToken || ""}
                    onChange={(e) =>
                      setConnectorConfig({ ...connectorConfig, apiToken: e.target.value })
                    }
                    placeholder="Your Jira API token"
                    data-testid="input-jira-token"
                  />{" "}
                </div>{" "}
              </>
            )}
            {connectorType === "slack" && (
              <div className="space-y-2">
                {" "}
                <Label>Webhook URL</Label>{" "}
                <Input
                  value={connectorConfig.webhookUrl || ""}
                  onChange={(e) =>
                    setConnectorConfig({ ...connectorConfig, webhookUrl: e.target.value })
                  }
                  placeholder="https://hooks.slack.com/services/..."
                  data-testid="input-slack-webhook"
                />{" "}
              </div>
            )}
            {connectorType === "servicenow" && (
              <>
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Instance URL</Label>{" "}
                  <Input
                    value={connectorConfig.instanceUrl || ""}
                    onChange={(e) =>
                      setConnectorConfig({ ...connectorConfig, instanceUrl: e.target.value })
                    }
                    placeholder="https://yourcompany.service-now.com"
                    data-testid="input-servicenow-url"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Username</Label>{" "}
                  <Input
                    value={connectorConfig.username || ""}
                    onChange={(e) =>
                      setConnectorConfig({ ...connectorConfig, username: e.target.value })
                    }
                    placeholder="admin"
                    data-testid="input-servicenow-user"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Password</Label>{" "}
                  <Input
                    type="password"
                    value={connectorConfig.password || ""}
                    onChange={(e) =>
                      setConnectorConfig({ ...connectorConfig, password: e.target.value })
                    }
                    placeholder="Your password"
                    data-testid="input-servicenow-pass"
                  />{" "}
                </div>{" "}
              </>
            )}
            {connectorType === "webhook" && (
              <div className="space-y-2">
                {" "}
                <Label>Webhook URL</Label>{" "}
                <Input
                  value={connectorConfig.webhookUrl || ""}
                  onChange={(e) =>
                    setConnectorConfig({ ...connectorConfig, webhookUrl: e.target.value })
                  }
                  placeholder="https://api.example.com/webhook"
                  data-testid="input-custom-webhook"
                />{" "}
              </div>
            )}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setShowAddConnector(false)}>
              Cancel
            </Button>{" "}
            <Button
              onClick={() =>
                createMutation.mutate({
                  connector_type: connectorType,
                  name:
                    connectorName ||
                    `${connectorTypes.find((t) => t.id === connectorType)?.name} Connection`,
                  config: connectorConfig,
                  is_active: true,
                })
              }
              disabled={!connectorName || createMutation.isPending}
              data-testid="button-confirm-add-connector"
            >
              {" "}
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              Add Connector
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function AuditTab() {
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const { toast } = useToast();

  const queryParams = new URLSearchParams();
  if (eventFilter !== "all") queryParams.set("event_type", eventFilter);
  if (dateRange.from) queryParams.set("from_date", dateRange.from);
  if (dateRange.to) queryParams.set("to_date", dateRange.to);
  const queryString = queryParams.toString();
  const fullUrl = queryString
    ? `/api/workflows/audit-logs?${queryString}`
    : "/api/workflows/audit-logs";

  const {
    data: logsData,
    isLoading,
    isError,
  } = useQuery<{ logs: any[]; total: number }>({
    queryKey: [fullUrl],
  });
  const logs = Array.isArray(logsData?.logs) ? logsData.logs : [];

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/workflows/audit-logs/export?${queryString}`, {
        credentials: "include",
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `workflow-audit-logs-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast({ title: "Export complete", description: "Audit log has been downloaded." });
    } catch (error) {
      toast({ title: "Export failed", description: "Please try again.", variant: "destructive" });
    }
  };

  const eventTypes = [
    { value: "all", label: "All Events" },
    { value: "workflow_created", label: "Workflow Created" },
    { value: "workflow_started", label: "Workflow Started" },
    { value: "step_assigned", label: "Step Assigned" },
    { value: "step_completed", label: "Step Completed" },
    { value: "workflow_completed", label: "Workflow Completed" },
    { value: "sla_breach", label: "SLA Breach" },
    { value: "escalation", label: "Escalation" },
  ];

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case "workflow_created":
        return <Plus className="h-4 w-4 text-blue-500" />;
      case "workflow_started":
        return <Play className="h-4 w-4 text-green-500" />;
      case "step_assigned":
        return <Users className="h-4 w-4 text-purple-500" />;
      case "step_completed":
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case "workflow_completed":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "sla_breach":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "escalation":
        return <Bell className="h-4 w-4 text-orange-500" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Audit Trail</h3>{" "}
          <p className="text-sm text-muted-foreground">
            Complete history of workflow activities and
          </p>{" "}
        </div>{" "}
        <Button variant="outline" onClick={handleExport} data-testid="button-export-audit">
          {" "}
          <Download className="h-4 w-4 mr-2" /> Export CSV
        </Button>{" "}
      </div>{" "}
      <div className="flex flex-wrap items-center gap-4">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <Label>Event Type:</Label>{" "}
          <Select value={eventFilter} onValueChange={setEventFilter}>
            {" "}
            <SelectTrigger className="w-48" data-testid="select-event-filter">
              {" "}
              <SelectValue />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              {eventTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Label>From:</Label>{" "}
          <Input
            type="date"
            value={dateRange.from}
            onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
            className="w-40"
            data-testid="input-date-from"
          />{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Label>To:</Label>{" "}
          <Input
            type="date"
            value={dateRange.to}
            onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
            className="w-40"
            data-testid="input-date-to"
          />{" "}
        </div>{" "}
      </div>{" "}
      {isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <Card>
          {" "}
          <ScrollArea className="h-[500px]">
            {" "}
            <Table>
              {" "}
              <TableHeader className="sticky top-0 bg-card z-10">
                {" "}
                <TableRow>
                  {" "}
                  <TableHead className="w-12"></TableHead> <TableHead>Event</TableHead>{" "}
                  <TableHead>Workflow</TableHead> <TableHead>Actor</TableHead>{" "}
                  <TableHead>Details</TableHead> <TableHead>Timestamp</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {logs.map((log) => (
                  <TableRow key={log.id} data-testid={`row-audit-${log.id}`}>
                    {" "}
                    <TableCell>{getEventIcon(log.event_type)}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="outline" className="capitalize">
                        {" "}
                        {log.event_type?.replace(/_/g, " ")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="font-medium">
                      {" "}
                      {log.workflow_name ||
                        `Workflow #${log.workflow_instance_id || log.workflow_definition_id}`}
                    </TableCell>{" "}
                    <TableCell>{log.actor_name || "System"}</TableCell>{" "}
                    <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                      {" "}
                      {log.details ? JSON.stringify(log.details) : "-"}
                    </TableCell>{" "}
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {" "}
                      {new Date(log.created_at).toLocaleString()}
                    </TableCell>{" "}
                  </TableRow>
                ))}
                {logs.length === 0 && (
                  <TableRow>
                    {" "}
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      {" "}
                      <History className="h-8 w-8 mx-auto mb-2 opacity-50" /> No audit logs found
                      for the selected filters.
                    </TableCell>{" "}
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>{" "}
          </ScrollArea>{" "}
        </Card>
      )}
    </div>
  );
}

function AnalyticsTab() {
  const {
    data: analytics,
    isLoading,
    isError,
  } = useQuery<WorkflowAnalytics>({
    queryKey: ["/api/workflows/analytics"],
  });

  const defaultAnalytics: WorkflowAnalytics = {
    totalExecutions: 0,
    completionRate: 0,
    avgDurationHours: 0,
    slaBreaches: 0,
    executionsByWorkflow: [],
    completionTrend: [],
  };

  const analyticsData = {
    totalExecutions: analytics?.totalExecutions ?? defaultAnalytics.totalExecutions,
    completionRate: analytics?.completionRate ?? defaultAnalytics.completionRate,
    avgDurationHours: analytics?.avgDurationHours ?? defaultAnalytics.avgDurationHours,
    slaBreaches: analytics?.slaBreaches ?? defaultAnalytics.slaBreaches,
    executionsByWorkflow: Array.isArray(analytics?.executionsByWorkflow)
      ? analytics.executionsByWorkflow
      : [],
    completionTrend: Array.isArray(analytics?.completionTrend) ? analytics.completionTrend : [],
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  const executions = analyticsData.executionsByWorkflow || [];
  const trends = analyticsData.completionTrend || [];
  const maxExecution = executions.length > 0 ? Math.max(...executions.map((e) => e.count), 1) : 1;

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <StatCard
          title="Total Executions"
          value={analyticsData.totalExecutions}
          subtitle="All-time workflow runs"
          icon={Activity}
          trend="+12%"
          gradient="from-blue-500/10 to-blue-600/5"
          testId="card-stat-executions"
        />{" "}
        <StatCard
          title="Completion Rate"
          value={`${analyticsData.completionRate}%`}
          subtitle="completed"
          icon={CheckCircle2}
          gradient="from-green-500/10 to-green-600/5"
          testId="card-stat-completion"
        />{" "}
        <StatCard
          title="Avg Duration"
          value={`${analyticsData.avgDurationHours}h`}
          subtitle="Average completion time"
          icon={Timer}
          gradient="from-purple-500/10 to-purple-600/5"
          testId="card-stat-duration"
        />{" "}
        <StatCard
          title="SLA Breaches"
          value={analyticsData.slaBreaches}
          subtitle="Deadlines missed"
          icon={AlertTriangle}
          gradient="from-red-500/10 to-red-600/5"
          testId="card-stat-breaches"
        />{" "}
      </div>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {" "}
        <Card data-testid="card-executions-chart">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <BarChart3 className="h-5 w-5 text-blue-500" /> Executions by Workflow
            </CardTitle>{" "}
            <CardDescription>Distribution of workflow runs</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-3">
              {" "}
              {executions.map((item, idx) => (
                <div key={idx} data-testid={`bar-execution-${idx}`}>
                  {" "}
                  <div className="flex items-center justify-between mb-1">
                    {" "}
                    <span className="text-sm font-medium">{item.name}</span>{" "}
                    <span className="text-sm font-bold">{item.count}</span>{" "}
                  </div>{" "}
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    {" "}
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${(item.count / maxExecution) * 100}%` }}
                    />{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-trend-chart">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <TrendingUp className="h-5 w-5 text-green-500" /> Completion Trends
            </CardTitle>{" "}
            <CardDescription>Weekly completion vs failure rates</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-4">
              {" "}
              {trends.map((week, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4"
                  data-testid={`trend-week-${idx}`}
                >
                  {" "}
                  <span className="text-sm text-muted-foreground w-16">{week.date}</span>{" "}
                  <div className="flex-1 flex items-center gap-2">
                    {" "}
                    <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden flex">
                      {" "}
                      <div
                        className="h-full bg-gradient-to-r from-green-400 to-green-500"
                        style={{
                          width: `${(week.completed / (week.completed + week.failed)) * 100}%`,
                        }}
                      />{" "}
                      <div
                        className="h-full bg-gradient-to-r from-red-400 to-red-500"
                        style={{
                          width: `${(week.failed / (week.completed + week.failed)) * 100}%`,
                        }}
                      />{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2 text-xs">
                      {" "}
                      <span className="text-green-600 dark:text-green-400">
                        {week.completed}
                      </span>{" "}
                      <span className="text-muted-foreground">/</span>{" "}
                      <span className="text-red-600 dark:text-red-400">{week.failed}</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
            <div className="flex items-center justify-center gap-6 mt-4 text-xs">
              {" "}
              <div className="flex items-center gap-1">
                {" "}
                <div className="w-3 h-3 rounded bg-gradient-to-r from-green-400 to-green-500" />{" "}
                <span className="text-muted-foreground">Completed</span>{" "}
              </div>{" "}
              <div className="flex items-center gap-1">
                {" "}
                <div className="w-3 h-3 rounded bg-gradient-to-r from-red-400 to-red-500" />{" "}
                <span className="text-muted-foreground">Failed</span>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}

export function WorkflowBuilderContent() {
  return <WorkflowBuilder />;
}

export default function WorkflowBuilder() {
  const [activeTab, setActiveTab] = useState("templates");

  return (
    <div className="min-h-[100dvh] bg-background" style={{ minHeight: "100dvh" }}>
      {" "}
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6 pb-safe">
        {" "}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {" "}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            {" "}
            <div>
              {" "}
              <h1
                className="text-2xl font-bold flex items-center gap-2"
                data-testid="text-page-title"
              >
                {" "}
                <Workflow className="h-6 w-6 text-cyan-500" /> Workflow Automation
              </h1>{" "}
              <p className="text-muted-foreground mt-1">
                compliance workflows with automated task orchestration
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </motion.div>{" "}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {" "}
          <ScrollArea className="w-full">
            {" "}
            <TabsList className="inline-flex w-auto gap-1" data-testid="tabs-workflow">
              {" "}
              <TabsTrigger value="templates" data-testid="tab-templates">
                {" "}
                <LayoutGrid className="h-4 w-4 mr-2" /> Templates
              </TabsTrigger>{" "}
              <TabsTrigger value="my-workflows" data-testid="tab-my-workflows">
                {" "}
                <List className="h-4 w-4 mr-2" /> My Workflows
              </TabsTrigger>{" "}
              <TabsTrigger value="designer" data-testid="tab-designer">
                {" "}
                <PenTool className="h-4 w-4 mr-2" /> Designer
              </TabsTrigger>{" "}
              <TabsTrigger value="dashboard" data-testid="tab-dashboard">
                {" "}
                <Kanban className="h-4 w-4 mr-2" /> Dashboard
              </TabsTrigger>{" "}
              <TabsTrigger value="triggers" data-testid="tab-triggers">
                {" "}
                <Zap className="h-4 w-4 mr-2" /> Triggers
              </TabsTrigger>{" "}
              <TabsTrigger value="connectors" data-testid="tab-connectors">
                {" "}
                <Link2 className="h-4 w-4 mr-2" /> Connectors
              </TabsTrigger>{" "}
              <TabsTrigger value="audit" data-testid="tab-audit">
                {" "}
                <History className="h-4 w-4 mr-2" /> Audit Trail
              </TabsTrigger>{" "}
              <TabsTrigger value="analytics" data-testid="tab-analytics">
                {" "}
                <BarChart3 className="h-4 w-4 mr-2" /> Analytics
              </TabsTrigger>{" "}
            </TabsList>{" "}
          </ScrollArea>{" "}
          <AnimatePresence mode="wait">
            {" "}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {" "}
              <TabsContent value="templates" className="mt-0">
                {" "}
                <TemplatesTab />{" "}
              </TabsContent>{" "}
              <TabsContent value="my-workflows" className="mt-0">
                {" "}
                <MyWorkflowsTab />{" "}
              </TabsContent>{" "}
              <TabsContent value="designer" className="mt-0">
                {" "}
                <DesignerTab />{" "}
              </TabsContent>{" "}
              <TabsContent value="dashboard" className="mt-0">
                {" "}
                <DashboardTab />{" "}
              </TabsContent>{" "}
              <TabsContent value="triggers" className="mt-0">
                {" "}
                <TriggersTab />{" "}
              </TabsContent>{" "}
              <TabsContent value="connectors" className="mt-0">
                {" "}
                <ConnectorsTab />{" "}
              </TabsContent>{" "}
              <TabsContent value="audit" className="mt-0">
                {" "}
                <AuditTab />{" "}
              </TabsContent>{" "}
              <TabsContent value="analytics" className="mt-0">
                {" "}
                <AnalyticsTab />{" "}
              </TabsContent>{" "}
            </motion.div>{" "}
          </AnimatePresence>{" "}
        </Tabs>{" "}
      </div>{" "}
    </div>
  );
}
