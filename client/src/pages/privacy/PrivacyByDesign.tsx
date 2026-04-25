import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Plus,
  Search,
  Shield,
  CheckCircle2,
  Clock,
  Eye,
  Edit,
  ChevronRight,
  Lock,
  Database,
  Users,
  AlertTriangle,
  FileCheck,
  ArrowRight,
  CheckSquare,
  XSquare,
  ExternalLink,
} from "lucide-react";
import { z } from "zod";
import { format } from "date-fns";

interface PbDProject {
  id: string;
  name: string;
  description?: string;
  stage: "initiation" | "design" | "development" | "testing" | "production";
  status: "draft" | "in_review" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
  owner: string;
  checklistProgress: number;
  dataInventoryLinked: boolean;
}

interface PrivacyPrinciple {
  id: string;
  name: string;
  description: string;
  category: string;
  isCompleted: boolean;
  notes?: string;
  evidenceUrl?: string;
}

interface ApprovalGate {
  id: string;
  name: string;
  role: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  comments?: string;
}

const projectFormSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
  stage: z.enum(["initiation", "design", "development", "testing", "production"]),
  owner: z.string().min(1, "Owner is required"),
});

type ProjectFormValues = z.infer<typeof projectFormSchema>;

const STAGE_COLORS: Record<string, { bg: string; text: string }> = {
  initiation: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
  },
  design: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  development: {
    bg: "bg-purple-500/10 dark:bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
  },
  testing: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  production: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  draft: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
  in_review: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  approved: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  rejected: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const APPROVAL_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  approved: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  rejected: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const PROJECT_STAGES = [
  { value: "initiation", label: "Initiation" },
  { value: "design", label: "Design" },
  { value: "development", label: "Development" },
  { value: "testing", label: "Testing" },
  { value: "production", label: "Production" },
];

const PRIVACY_PRINCIPLES = [
  {
    category: "Data Minimization",
    principles: [
      { id: "dm1", name: "Collect only necessary data", description: "Only collect personal data" },
      {
        id: "dm2",
        name: "Define retention periods",
        description: "Establish and document data retention periods for all",
      },
      {
        id: "dm3",
        name: "Implement data deletion",
        description: "Technical capability to delete data when no longer",
      },
    ],
  },
  {
    category: "Purpose Limitation",
    principles: [
      {
        id: "pl1",
        name: "Document processing purposes",
        description: "Clearly document all purposes for",
      },
      {
        id: "pl2",
        name: "Prevent function creep",
        description: "Controls to prevent data use beyond original purposes",
      },
    ],
  },
  {
    category: "Transparency",
    principles: [
      {
        id: "tr1",
        name: "Privacy notice",
        description: "Clear and accessible privacy notice for data subjects",
      },
      {
        id: "tr2",
        name: "Consent mechanisms",
        description: "Implement compliant consent collection where required",
      },
      {
        id: "tr3",
        name: "Data subject rights",
        description: "Enable data subjects to exercise their rights",
      },
    ],
  },
  {
    category: "Security",
    principles: [
      {
        id: "sec1",
        name: "Encryption at rest",
        description: "Personal data encrypted when stored",
      },
      {
        id: "sec2",
        name: "Encryption in transit",
        description: "Personal data encrypted during transmission",
      },
      {
        id: "sec3",
        name: "Access controls",
        description: "Role-based access controls for personal data",
      },
      {
        id: "sec4",
        name: "Audit logging",
        description: "Log access to personal data for audit purposes",
      },
    ],
  },
  {
    category: "Accountability",
    principles: [
      {
        id: "acc1",
        name: "Privacy impact assessment",
        description: "Complete PIA/DPIA for high-risk processing",
      },
      {
        id: "acc2",
        name: "Vendor assessment",
        description: "Assess privacy practices of third-party processors",
      },
      { id: "acc3", name: "Training", description: "Privacy training for team members" },
    ],
  },
];

function StageBadge({ stage }: { stage: string }) {
  const colors = STAGE_COLORS[stage] || STAGE_COLORS.initiation;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {stage}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.draft;
  const label = status.replace(/_/g, " ");
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {label}
    </Badge>
  );
}

function ApprovalStatusBadge({ status }: { status: string }) {
  const colors = APPROVAL_STATUS_COLORS[status] || APPROVAL_STATUS_COLORS.pending;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

export default function PrivacyByDesign() {
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<PbDProject | null>(null);
  const [selectedTab, setSelectedTab] = useState("projects");
  const [approvalGateStatuses, setApprovalGateStatuses] = useState<
    Record<string, "pending" | "approved" | "rejected">
  >({});
  const { toast } = useToast();

  const {
    data: projects,
    isLoading,
    isError,
  } = useQuery<PbDProject[]>({
    queryKey: ["/api/privacy-by-design/projects"],
  });

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: "",
      stage: "initiation",
      owner: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (_data: ProjectFormValues) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Project Created",
        description: "Privacy by Design project created successfully.",
      });
    },
  });

  const updateChecklistMutation = useMutation({
    mutationFn: async ({
      projectId: _projectId,
      principleId: _principleId,
      completed: _completed,
    }: {
      projectId: string;
      principleId: string;
      completed: boolean;
    }) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Checklist Updated",
        description: "Privacy checklist item updated successfully.",
      });
    },
  });

  // Sample projects for demonstration purposes - replace with your actual project data
  const mockProjects: PbDProject[] = projects || [
    {
      id: "1",
      name: "[Sample] Portal Redesign",
      description: "Example: Modernizing the customer-facing portal with new privacy",
      stage: "design",
      status: "in_review",
      createdAt: "2024-12-01",
      updatedAt: "2024-12-20",
      owner: "Project Owner",
      checklistProgress: 45,
      dataInventoryLinked: true,
    },
    {
      id: "2",
      name: "[Sample] Mobile App v3.0",
      description: "Example: New mobile app version with enhanced data",
      stage: "development",
      status: "approved",
      createdAt: "2024-11-15",
      updatedAt: "2024-12-18",
      owner: "Project Owner",
      checklistProgress: 80,
      dataInventoryLinked: true,
    },
    {
      id: "3",
      name: "[Sample] Analytics Dashboard",
      description: "Example: Internal analytics using aggregated customer data",
      stage: "initiation",
      status: "draft",
      createdAt: "2024-12-15",
      updatedAt: "2024-12-15",
      owner: "Project Owner",
      checklistProgress: 10,
      dataInventoryLinked: false,
    },
    {
      id: "4",
      name: "[Sample] AI Recommendation Engine",
      description: "Example: ML-based product recommendations",
      stage: "testing",
      status: "in_review",
      createdAt: "2024-10-01",
      updatedAt: "2024-12-19",
      owner: "Project Owner",
      checklistProgress: 65,
      dataInventoryLinked: true,
    },
  ];

  // Sample approval gates for demonstration purposes
  const mockApprovalGates: ApprovalGate[] = [
    {
      id: "1",
      name: "Privacy Review",
      role: "DPO",
      status: "approved",
      approvedBy: "[Sample] DPO Approver",
      approvedAt: "2024-12-15",
    },
    {
      id: "2",
      name: "Security Review",
      role: "CISO",
      status: "approved",
      approvedBy: "[Sample] CISO Approver",
      approvedAt: "2024-12-16",
    },
    { id: "3", name: "Legal Review", role: "Legal Counsel", status: "pending" },
    { id: "4", name: "Final Approval", role: "Product Owner", status: "pending" },
  ];

  const mockChecklist: Record<string, boolean> = {
    dm1: true,
    dm2: true,
    dm3: false,
    pl1: true,
    pl2: false,
    tr1: true,
    tr2: true,
    tr3: false,
    sec1: true,
    sec2: true,
    sec3: true,
    sec4: false,
    acc1: false,
    acc2: false,
    acc3: true,
  };

  const stats = {
    total: mockProjects.length,
    inReview: mockProjects.filter((p) => p.status === "in_review").length,
    approved: mockProjects.filter((p) => p.status === "approved").length,
    needsWork: mockProjects.filter((p) => p.checklistProgress < 50).length,
  };

  const filteredProjects = mockProjects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = stageFilter === "all" || project.stage === stageFilter;
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    return matchesSearch && matchesStage && matchesStatus;
  });

  const totalPrinciples = PRIVACY_PRINCIPLES.reduce((acc, cat) => acc + cat.principles.length, 0);
  const completedPrinciples = Object.values(mockChecklist).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Privacy by Design
          </h1>{" "}
          <p className="text-muted-foreground">Embed privacy into project development from</p>{" "}
        </div>{" "}
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-project">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> New Project
        </Button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-projects">
              {stats.total}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Privacy assessments</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">In Review</CardTitle>{" "}
            <Clock className="h-4 w-4 text-blue-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-in-review">
              {stats.inReview}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Awaiting approval</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-approved">
              {stats.approved}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Ready to proceed</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Needs Attention</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-needs-attention">
              {stats.needsWork}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Below 50% complete</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="projects" data-testid="tab-projects">
            Projects
          </TabsTrigger>{" "}
          <TabsTrigger value="checklist" data-testid="tab-checklist">
            Privacy Checklist
          </TabsTrigger>{" "}
          <TabsTrigger value="approvals" data-testid="tab-approvals">
            Approval Workflow
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="projects" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>All Projects</CardTitle>{" "}
              <CardDescription>
                Projects undergoing privacy by design assessment
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {" "}
                <div className="relative flex-1 min-w-[200px]">
                  {" "}
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                  <Input
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search"
                  />{" "}
                </div>{" "}
                <Select value={stageFilter} onValueChange={setStageFilter}>
                  {" "}
                  <SelectTrigger className="w-[140px]" data-testid="filter-stage">
                    {" "}
                    <SelectValue placeholder="Stage" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Stages</SelectItem>{" "}
                    {PROJECT_STAGES.map((stage) => (
                      <SelectItem key={stage.value} value={stage.value}>
                        {stage.label}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  {" "}
                  <SelectTrigger className="w-[140px]" data-testid="filter-status">
                    {" "}
                    <SelectValue placeholder="Status" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Status</SelectItem>{" "}
                    <SelectItem value="draft">Draft</SelectItem>{" "}
                    <SelectItem value="in_review">In Review</SelectItem>{" "}
                    <SelectItem value="approved">Approved</SelectItem>{" "}
                    <SelectItem value="rejected">Rejected</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              {isLoading ? (
                <div className="space-y-2">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {filteredProjects.map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between gap-4 p-4 border rounded-md hover-elevate cursor-pointer"
                      onClick={() => setSelectedProject(project)}
                      data-testid={`card-project-${project.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        {" "}
                        <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {" "}
                          <Shield className="h-5 w-5 text-primary" />{" "}
                        </div>{" "}
                        <div className="flex-1 min-w-0">
                          {" "}
                          <div className="flex items-center gap-2 flex-wrap">
                            {" "}
                            <h3 className="font-medium truncate">{project.name}</h3>{" "}
                            <StageBadge stage={project.stage} />{" "}
                            <StatusBadge status={project.status} />{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground truncate">
                            {project.description}
                          </p>{" "}
                          <div className="flex items-center gap-4 mt-1">
                            {" "}
                            <span className="text-xs text-muted-foreground">
                              Owner: {project.owner}
                            </span>{" "}
                            {project.dataInventoryLinked && (
                              <Badge variant="outline" className="text-xs gap-1">
                                {" "}
                                <Database className="h-3 w-3" /> Data Inventory Linked
                              </Badge>
                            )}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-4 flex-shrink-0">
                        {" "}
                        <div className="text-right">
                          {" "}
                          <p className="text-sm font-medium">{project.checklistProgress}%</p>{" "}
                          <Progress value={project.checklistProgress} className="h-2 w-20" />{" "}
                        </div>{" "}
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="checklist" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle>Privacy Principles Checklist</CardTitle>{" "}
                  <CardDescription>
                    {" "}
                    {selectedProject
                      ? `Checklist for: ${selectedProject.name}`
                      : "Select a project to view its checklist"}
                  </CardDescription>{" "}
                </div>{" "}
                <div className="text-right">
                  {" "}
                  <p className="text-2xl font-bold">
                    {completedPrinciples}/{totalPrinciples}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">principles completed</p>{" "}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-6">
                {" "}
                {PRIVACY_PRINCIPLES.map((category) => (
                  <div key={category.category} className="space-y-3">
                    {" "}
                    <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
                      {" "}
                      {category.category}
                    </h3>{" "}
                    <div className="space-y-2">
                      {" "}
                      {category.principles.map((principle) => {
                        const isCompleted = mockChecklist[principle.id] || false;
                        return (
                          <div
                            key={principle.id}
                            className="flex items-start gap-3 p-3 border rounded-md"
                            data-testid={`checklist-item-${principle.id}`}
                          >
                            {" "}
                            <Checkbox
                              checked={isCompleted}
                              onCheckedChange={(checked) => {
                                if (selectedProject) {
                                  updateChecklistMutation.mutate({
                                    projectId: selectedProject.id,
                                    principleId: principle.id,
                                    completed: !!checked,
                                  });
                                }
                              }}
                              data-testid={`checkbox-${principle.id}`}
                            />{" "}
                            <div className="flex-1">
                              {" "}
                              <p
                                className={`font-medium ${isCompleted ? "line-through text-muted-foreground" : ""}`}
                              >
                                {" "}
                                {principle.name}
                              </p>{" "}
                              <p className="text-sm text-muted-foreground">
                                {principle.description}
                              </p>{" "}
                            </div>{" "}
                            {isCompleted ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                            ) : (
                              <XSquare className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Link to Data Inventory</CardTitle>{" "}
              <CardDescription>Connect this project to your data</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex items-center justify-between gap-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Database className="h-5 w-5 text-muted-foreground" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Data Inventory Integration</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Map data elements to privacy requirements
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <Button
                  variant="outline"
                  data-testid="button-link-inventory"
                  onClick={() => {
                    window.location.href = "/consent-hub?tab=records";
                  }}
                >
                  {" "}
                  <ExternalLink className="h-4 w-4 mr-2" /> Open Data Inventory
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="approvals" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Approval Workflow</CardTitle>{" "}
              <CardDescription>Role-based approval gates for privacy sign-off</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-4">
                {" "}
                {mockApprovalGates.map((gate, index) => {
                  const effectiveStatus = approvalGateStatuses[gate.id] || gate.status;
                  return (
                    <div
                      key={gate.id}
                      className="relative"
                      data-testid={`approval-gate-${gate.id}`}
                    >
                      {" "}
                      {index < mockApprovalGates.length - 1 && (
                        <div className="absolute left-5 top-12 bottom-0 w-0.5 bg-border" />
                      )}
                      <div className="flex items-start gap-4">
                        {" "}
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            effectiveStatus === "approved"
                              ? "bg-green-500/10"
                              : effectiveStatus === "rejected"
                                ? "bg-red-500/10"
                                : "bg-muted"
                          }`}
                        >
                          {" "}
                          {effectiveStatus === "approved" ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          ) : effectiveStatus === "rejected" ? (
                            <XSquare className="h-5 w-5 text-red-500" />
                          ) : (
                            <Clock className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>{" "}
                        <div className="flex-1 pb-6">
                          {" "}
                          <div className="flex items-center justify-between gap-4">
                            {" "}
                            <div>
                              {" "}
                              <p className="font-medium">{gate.name}</p>{" "}
                              <p className="text-sm text-muted-foreground">
                                Required: {gate.role}
                              </p>{" "}
                            </div>{" "}
                            <ApprovalStatusBadge status={effectiveStatus} />{" "}
                          </div>{" "}
                          {(gate.approvedBy || effectiveStatus === "approved") && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {" "}
                              {gate.approvedBy
                                ? `Approved by ${gate.approvedBy} on ${gate.approvedAt && format(new Date(gate.approvedAt), "MMM d, yyyy")}`
                                : `Approved on ${format(new Date(), "MMM d, yyyy")}`}
                            </p>
                          )}
                          {effectiveStatus === "pending" && (
                            <div className="flex gap-2 mt-2">
                              {" "}
                              <Button
                                size="sm"
                                variant="outline"
                                data-testid={`button-approve-${gate.id}`}
                                onClick={() => {
                                  setApprovalGateStatuses((prev) => ({
                                    ...prev,
                                    [gate.id]: "approved",
                                  }));
                                  toast({
                                    title: "Gate Approved",
                                    description: `${gate.name}approval recorded successfully`,
                                  });
                                }}
                              >
                                {" "}
                                <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                              </Button>{" "}
                              <Button
                                size="sm"
                                variant="outline"
                                data-testid={`button-reject-${gate.id}`}
                                onClick={() => {
                                  setApprovalGateStatuses((prev) => ({
                                    ...prev,
                                    [gate.id]: "rejected",
                                  }));
                                  toast({
                                    title: "Gate Rejected",
                                    description: `${gate.name}rejected. Please provide feedback`,
                                  });
                                }}
                              >
                                {" "}
                                <XSquare className="h-4 w-4 mr-1" /> Reject
                              </Button>{" "}
                            </div>
                          )}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create Privacy by Design Project</DialogTitle>{" "}
            <DialogDescription>
              Start a new privacy assessment for your project
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form
              onSubmit={form.handleSubmit((data) => createMutation.mutate(data))}
              className="space-y-4"
            >
              {" "}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Project Name</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Customer Portal v2"
                        {...field}
                        data-testid="input-project-name"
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
                        placeholder="Brief description of the project..."
                        {...field}
                        data-testid="input-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={form.control}
                  name="stage"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Current Stage</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-stage">
                            {" "}
                            <SelectValue placeholder="Select stage" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {PROJECT_STAGES.map((stage) => (
                            <SelectItem key={stage.value} value={stage.value}>
                              {stage.label}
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
                  name="owner"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Owner</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="Project owner"
                          {...field}
                          data-testid="input-owner"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-project"
                >
                  {" "}
                  {createMutation.isPending ? "Creating..." : "Create Project"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
