import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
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
} from "@/components/ui/form";
import {
  Plus,
  FileText,
  Shield,
  Server,
  ArrowRightLeft,
  ArrowRight,
  Download,
  Eye,
  Edit,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Ban,
} from "lucide-react";
import { format } from "date-fns";
import { z } from "zod";

const COMPLIANCE_STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  not_started: { bg: "bg-muted", text: "text-muted-foreground", border: "border-muted" },
  in_progress: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
    border: "border-blue-500/30",
  },
  compliant: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
    border: "border-green-500/30",
  },
  non_compliant: {
    bg: "bg-red-500/10 dark:bg-red-500/20",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-500/30",
  },
  not_applicable: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
    border: "border-gray-500/30",
  },
};

const ARTIFACT_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  draft: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  review: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  approved: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  published: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  archived: { bg: "bg-muted", text: "text-muted-foreground" },
};

const TRAVEL_RULE_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  sent: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  received: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  confirmed: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  failed: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

interface Obligation {
  id: string;
  title: string;
  regulation: "mica" | "dora";
  articleReference: string;
  status: string;
  dueDate: string | null;
  assignedTo: string | null;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface Artifact {
  id: string;
  type: string;
  title: string;
  version: string;
  status: string;
  fileUrl?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface IctControl {
  id: string;
  controlId: string;
  title: string;
  category: string;
  doraArticle: string;
  implementationStatus: string;
  progressPercent: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface TravelRuleTransmission {
  id: string;
  transactionHash: string;
  originator: string;
  beneficiary: string;
  amount: string;
  currency: string;
  status: string;
  counterpartyVasp: string;
  createdAt: string;
  updatedAt: string;
}

const obligationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  regulation: z.enum(["mica", "dora"]),
  articleReference: z.string().min(1, "Article reference is required"),
  status: z.string().min(1, "Status is required"),
  dueDate: z.string().optional(),
  assignedTo: z.string().optional(),
  description: z.string().optional(),
});

const artifactSchema = z.object({
  type: z.string().min(1, "Type is required"),
  title: z.string().min(1, "Title is required"),
  version: z.string().min(1, "Version is required"),
  status: z.string().min(1, "Status is required"),
  description: z.string().optional(),
});

const ictControlSchema = z.object({
  controlId: z.string().min(1, "Control ID is required"),
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  doraArticle: z.string().min(1, "DORA Article is required"),
  implementationStatus: z.string().min(1, "Status is required"),
  progressPercent: z.coerce.number().min(0).max(100),
  description: z.string().optional(),
});

const travelRuleSchema = z.object({
  transactionHash: z.string().min(1, "Transaction hash is required"),
  originator: z.string().min(1, "Originator is required"),
  beneficiary: z.string().min(1, "Beneficiary is required"),
  amount: z.string().min(1, "Amount is required"),
  currency: z.string().min(1, "Currency is required"),
  status: z.string().min(1, "Status is required"),
  counterpartyVasp: z.string().min(1, "Counterparty VASP is required"),
});

type ObligationFormValues = z.infer<typeof obligationSchema>;
type ArtifactFormValues = z.infer<typeof artifactSchema>;
type IctControlFormValues = z.infer<typeof ictControlSchema>;
type TravelRuleFormValues = z.infer<typeof travelRuleSchema>;

function ComplianceStatusBadge({ status }: { status: string }) {
  const colors = COMPLIANCE_STATUS_COLORS[status] || COMPLIANCE_STATUS_COLORS.not_started;
  const label = status.replace(/_/g, " ");

  const getIcon = () => {
    switch (status) {
      case "compliant":
        return <CheckCircle className="h-3 w-3 mr-1" />;
      case "in_progress":
        return <Clock className="h-3 w-3 mr-1" />;
      case "non_compliant":
        return <XCircle className="h-3 w-3 mr-1" />;
      case "not_applicable":
        return <Ban className="h-3 w-3 mr-1" />;
      default:
        return <AlertTriangle className="h-3 w-3 mr-1" />;
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} ${colors.border} capitalize`}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {getIcon()}
      {label}
    </Badge>
  );
}

function ArtifactStatusBadge({ status }: { status: string }) {
  const colors = ARTIFACT_STATUS_COLORS[status] || ARTIFACT_STATUS_COLORS.draft;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

function TravelRuleStatusBadge({ status }: { status: string }) {
  const colors = TRAVEL_RULE_STATUS_COLORS[status] || TRAVEL_RULE_STATUS_COLORS.pending;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

const ARTIFACT_TYPES = [
  { value: "whitepaper", label: "Whitepaper" },
  { value: "ixbrl_report", label: "iXBRL Report" },
  { value: "disclosure", label: "Disclosure Document" },
  { value: "policy", label: "Policy Document" },
  { value: "audit_report", label: "Audit Report" },
  { value: "risk_assessment", label: "Risk Assessment" },
];

const ICT_CATEGORIES = [
  { value: "governance", label: "ICT Governance" },
  { value: "risk_management", label: "Risk Management" },
  { value: "incident_management", label: "Incident Management" },
  { value: "testing", label: "Digital Resilience Testing" },
  { value: "third_party", label: "Third-Party Risk" },
  { value: "information_sharing", label: "Information Sharing" },
];

export default function MicaDora() {
  const [activeTab, setActiveTab] = useState("obligations");
  const [isObligationDialogOpen, setIsObligationDialogOpen] = useState(false);
  const [isArtifactDialogOpen, setIsArtifactDialogOpen] = useState(false);
  const [isIctDialogOpen, setIsIctDialogOpen] = useState(false);
  const [isTravelRuleDialogOpen, setIsTravelRuleDialogOpen] = useState(false);
  const [editingObligation, setEditingObligation] = useState<Obligation | null>(null);
  const [editingArtifact, setEditingArtifact] = useState<Artifact | null>(null);
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [editingIctControl, setEditingIctControl] = useState<IctControl | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const orgProfileId = user?.orgProfileId || "";

  const {
    data: obligations,
    isLoading: obligationsLoading,
    isError: isErrorObligations,
  } = useQuery<Obligation[]>({
    queryKey: ["/api/mica-dora/obligations", { orgProfileId }],
    enabled: !!orgProfileId,
  });

  const {
    data: artifacts,
    isLoading: artifactsLoading,
    isError: isErrorArtifacts,
  } = useQuery<Artifact[]>({
    queryKey: ["/api/mica-dora/artifacts", { orgProfileId }],
    enabled: !!orgProfileId,
  });

  const {
    data: ictControls,
    isLoading: ictControlsLoading,
    isError: isErrorIctControls,
  } = useQuery<IctControl[]>({
    queryKey: ["/api/mica-dora/ict-controls", { orgProfileId }],
    enabled: !!orgProfileId,
  });

  const {
    data: travelRuleTransmissions,
    isLoading: travelRuleLoading,
    isError: isErrorTravelRule,
  } = useQuery<TravelRuleTransmission[]>({
    queryKey: ["/api/mica-dora/travel-rule", { orgProfileId }],
    enabled: !!orgProfileId,
  });

  const obligationForm = useForm<ObligationFormValues>({
    resolver: zodResolver(obligationSchema),
    defaultValues: {
      title: "",
      regulation: "mica",
      articleReference: "",
      status: "not_started",
      dueDate: "",
      assignedTo: "",
    },
  });

  const artifactForm = useForm<ArtifactFormValues>({
    resolver: zodResolver(artifactSchema),
    defaultValues: {
      type: "whitepaper",
      title: "",
      version: "1.0",
      status: "draft",
    },
  });

  const ictControlForm = useForm<IctControlFormValues>({
    resolver: zodResolver(ictControlSchema),
    defaultValues: {
      controlId: "",
      title: "",
      category: "governance",
      doraArticle: "",
      implementationStatus: "not_started",
      progressPercent: 0,
    },
  });

  const travelRuleForm = useForm<TravelRuleFormValues>({
    resolver: zodResolver(travelRuleSchema),
    defaultValues: {
      transactionHash: "",
      originator: "",
      beneficiary: "",
      amount: "",
      currency: "EUR",
      status: "pending",
      counterpartyVasp: "",
    },
  });

  const createObligationMutation = useMutation({
    mutationFn: async (data: ObligationFormValues) => {
      return apiRequest("POST", "/api/mica-dora/obligations", { ...data, orgProfileId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/obligations"] });
      setIsObligationDialogOpen(false);
      obligationForm.reset();
      toast({
        title: "Obligation Created",
        description: "The compliance obligation has been added.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create obligation.",
        variant: "destructive",
      });
    },
  });

  const updateObligationMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ObligationFormValues }) => {
      return apiRequest("PATCH", `/api/mica-dora/obligations/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/obligations"] });
      setIsObligationDialogOpen(false);
      setEditingObligation(null);
      obligationForm.reset();
      toast({ title: "Obligation Updated", description: "The obligation updated." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update obligation.",
        variant: "destructive",
      });
    },
  });

  const createArtifactMutation = useMutation({
    mutationFn: async (data: ArtifactFormValues) => {
      return apiRequest("POST", "/api/mica-dora/artifacts", { ...data, orgProfileId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/artifacts"] });
      setIsArtifactDialogOpen(false);
      artifactForm.reset();
      toast({ title: "Artifact Created", description: "The compliance artifact has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create artifact.", variant: "destructive" });
    },
  });

  const createIctControlMutation = useMutation({
    mutationFn: async (data: IctControlFormValues) => {
      return apiRequest("POST", "/api/mica-dora/ict-controls", { ...data, orgProfileId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/ict-controls"] });
      setIsIctDialogOpen(false);
      ictControlForm.reset();
      toast({ title: "ICT Control Created", description: "The ICT control has been added." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create ICT control.",
        variant: "destructive",
      });
    },
  });

  const createTravelRuleMutation = useMutation({
    mutationFn: async (data: TravelRuleFormValues) => {
      return apiRequest("POST", "/api/mica-dora/travel-rule", { ...data, orgProfileId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/travel-rule"] });
      setIsTravelRuleDialogOpen(false);
      travelRuleForm.reset();
      toast({
        title: "Transmission Created",
        description: "The travel rule transmission has been recorded.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create travel rule transmission.",
        variant: "destructive",
      });
    },
  });

  const handleEditObligation = (obligation: Obligation) => {
    setEditingObligation(obligation);
    obligationForm.reset({
      title: obligation.title,
      regulation: obligation.regulation,
      articleReference: obligation.articleReference,
      status: obligation.status,
      dueDate: obligation.dueDate || "",
      assignedTo: obligation.assignedTo || "",
      description: obligation.description || "",
    });
    setIsObligationDialogOpen(true);
  };

  const handleObligationSubmit = (data: ObligationFormValues) => {
    if (editingObligation) {
      updateObligationMutation.mutate({ id: editingObligation.id, data });
    } else {
      createObligationMutation.mutate(data);
    }
  };

  const handleObligationDialogClose = (open: boolean) => {
    setIsObligationDialogOpen(open);
    if (!open) {
      setEditingObligation(null);
      obligationForm.reset();
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">MiCA/DORA Compliance</h1>{" "}
          <p className="text-muted-foreground mt-1">Manage EU digital asset</p>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="obligations" data-testid="tab-obligations">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Obligations
          </TabsTrigger>{" "}
          <TabsTrigger value="artifacts" data-testid="tab-artifacts">
            {" "}
            <Shield className="h-4 w-4 mr-2" /> Artifacts
          </TabsTrigger>{" "}
          <TabsTrigger value="ict-controls" data-testid="tab-ict-controls">
            {" "}
            <Server className="h-4 w-4 mr-2" /> ICT Controls
          </TabsTrigger>{" "}
          <TabsTrigger value="travel-rule" data-testid="tab-travel-rule">
            {" "}
            <ArrowRightLeft className="h-4 w-4 mr-2" /> Travel Rule
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="obligations" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
              {" "}
              <div>
                {" "}
                <CardTitle>Compliance Obligations</CardTitle>{" "}
                <CardDescription>Track MiCA and DORA regulatory requirements</CardDescription>{" "}
              </div>{" "}
              <Dialog open={isObligationDialogOpen} onOpenChange={handleObligationDialogClose}>
                {" "}
                <DialogTrigger asChild>
                  <Button data-testid="button-create-obligation">
                    {" "}
                    <Plus className="h-4 w-4 mr-2" /> Create Obligation
                  </Button>
                </DialogTrigger>{" "}
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  {" "}
                  <DialogHeader>
                    {" "}
                    <DialogTitle>
                      {editingObligation ? "Edit Obligation" : "Create Obligation"}
                    </DialogTitle>{" "}
                    <DialogDescription>
                      {" "}
                      {editingObligation
                        ? "Update compliance obligation details"
                        : "Add a new regulatory compliance obligation"}
                    </DialogDescription>{" "}
                  </DialogHeader>{" "}
                  <Form {...obligationForm}>
                    {" "}
                    <form
                      onSubmit={obligationForm.handleSubmit(handleObligationSubmit)}
                      className="space-y-4"
                    >
                      {" "}
                      <FormField
                        control={obligationForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Title</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., ART Whitepaper Disclosure"
                                {...field}
                                data-testid="input-obligation-title"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={obligationForm.control}
                          name="regulation"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Regulation</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-obligation-regulation">
                                    {" "}
                                    <SelectValue placeholder="Select regulation" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  <SelectItem value="mica">MiCA</SelectItem>{" "}
                                  <SelectItem value="dora">DORA</SelectItem>{" "}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={obligationForm.control}
                          name="articleReference"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Article Reference</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="e.g., Article 6(1)"
                                  {...field}
                                  data-testid="input-obligation-article"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={obligationForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Status</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-obligation-status">
                                    {" "}
                                    <SelectValue placeholder="Select status" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  <SelectItem value="not_started">Not Started</SelectItem>{" "}
                                  <SelectItem value="in_progress">In Progress</SelectItem>{" "}
                                  <SelectItem value="compliant">Compliant</SelectItem>{" "}
                                  <SelectItem value="non_compliant">Non-Compliant</SelectItem>{" "}
                                  <SelectItem value="not_applicable">
                                    Not Applicable
                                  </SelectItem>{" "}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={obligationForm.control}
                          name="dueDate"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Due Date</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  type="date"
                                  {...field}
                                  data-testid="input-obligation-due-date"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <FormField
                        control={obligationForm.control}
                        name="assignedTo"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Assigned To</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., Compliance Team"
                                {...field}
                                data-testid="input-obligation-assigned"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={obligationForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Description</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Textarea
                                placeholder="Describe the obligation requirements..."
                                {...field}
                                data-testid="textarea-obligation-description"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="flex justify-end gap-2">
                        {" "}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleObligationDialogClose(false)}
                        >
                          {" "}
                          Cancel
                        </Button>{" "}
                        <Button
                          type="submit"
                          disabled={
                            createObligationMutation.isPending || updateObligationMutation.isPending
                          }
                          data-testid="button-submit-obligation"
                        >
                          {" "}
                          {editingObligation ? "Update" : "Create"}
                        </Button>{" "}
                      </div>{" "}
                    </form>{" "}
                  </Form>{" "}
                </DialogContent>{" "}
              </Dialog>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {obligationsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                      {" "}
                      <Skeleton className="h-12 flex-1" />{" "}
                    </div>
                  ))}
                </div>
              ) : obligations && obligations.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Title</TableHead> <TableHead>Regulation</TableHead>{" "}
                      <TableHead>Article</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Due Date</TableHead> <TableHead>Assigned To</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {obligations.map((obligation) => (
                      <TableRow key={obligation.id} data-testid={`row-obligation-${obligation.id}`}>
                        {" "}
                        <TableCell className="font-medium">{obligation.title}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline" className="uppercase">
                            {obligation.regulation}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {obligation.articleReference}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <ComplianceStatusBadge status={obligation.status} />{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {obligation.dueDate
                            ? format(new Date(obligation.dueDate), "MMM d, yyyy")
                            : "-"}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {obligation.assignedTo || "-"}
                        </TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditObligation(obligation)}
                            data-testid={`button-edit-obligation-${obligation.id}`}
                          >
                            {" "}
                            <Edit className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12">
                  {" "}
                  <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />{" "}
                  <p className="text-muted-foreground">No obligations found</p>{" "}
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setIsObligationDialogOpen(true)}
                    data-testid="button-create-first-obligation"
                  >
                    {" "}
                    Create your first obligation
                  </Button>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="artifacts" className="mt-6">
          {" "}
          <div className="flex items-center justify-between gap-4 mb-6">
            {" "}
            <div>
              {" "}
              <h2 className="text-xl font-semibold">Compliance Artifacts</h2>{" "}
              <p className="text-muted-foreground text-sm">
                Whitepapers, iXBRL reports, and disclosure documents
              </p>{" "}
            </div>{" "}
            <Dialog open={isArtifactDialogOpen} onOpenChange={setIsArtifactDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-create-artifact">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Add Artifact
                </Button>
              </DialogTrigger>{" "}
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Add Compliance Artifact</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Upload or create a new compliance artifact
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <Form {...artifactForm}>
                  {" "}
                  <form
                    onSubmit={artifactForm.handleSubmit((data) =>
                      createArtifactMutation.mutate(data),
                    )}
                    className="space-y-4"
                  >
                    {" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={artifactForm.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Artifact Type</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-artifact-type">
                                  {" "}
                                  <SelectValue placeholder="Select type" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {ARTIFACT_TYPES.map((type) => (
                                  <SelectItem key={type.value} value={type.value}>
                                    {type.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={artifactForm.control}
                        name="version"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Version</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="1.0"
                                {...field}
                                data-testid="input-artifact-version"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <FormField
                      control={artifactForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Title</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., ART Whitepaper Q4 2024"
                              {...field}
                              data-testid="input-artifact-title"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={artifactForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Status</FormLabel>{" "}
                          <Select onValueChange={field.onChange} value={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-artifact-status">
                                {" "}
                                <SelectValue placeholder="Select status" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="draft">Draft</SelectItem>{" "}
                              <SelectItem value="review">Under Review</SelectItem>{" "}
                              <SelectItem value="approved">Approved</SelectItem>{" "}
                              <SelectItem value="published">Published</SelectItem>{" "}
                              <SelectItem value="archived">Archived</SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={artifactForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Description</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Textarea
                              placeholder="Describe the artifact..."
                              {...field}
                              data-testid="textarea-artifact-description"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <div className="flex justify-end gap-2">
                      {" "}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsArtifactDialogOpen(false)}
                      >
                        {" "}
                        Cancel
                      </Button>{" "}
                      <Button
                        type="submit"
                        disabled={createArtifactMutation.isPending}
                        data-testid="button-submit-artifact"
                      >
                        {" "}
                        Add Artifact
                      </Button>{" "}
                    </div>{" "}
                  </form>{" "}
                </Form>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
          {artifactsLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <Skeleton className="h-6 w-48" /> <Skeleton className="h-4 w-32 mt-2" />{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <Skeleton className="h-20 w-full" />{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          ) : artifacts && artifacts.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {artifacts.map((artifact) => (
                <Card key={artifact.id} data-testid={`card-artifact-${artifact.id}`}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-start justify-between gap-2">
                      {" "}
                      <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                        {" "}
                        <FileText className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <ArtifactStatusBadge status={artifact.status} />{" "}
                    </div>{" "}
                    <CardTitle className="text-lg mt-3">{artifact.title}</CardTitle>{" "}
                    <CardDescription>
                      {" "}
                      {ARTIFACT_TYPES.find((t) => t.value === artifact.type)?.label ||
                        artifact.type}{" "}
                      - v{artifact.version}
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    {artifact.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {" "}
                        {artifact.description}
                      </p>
                    )}
                    <div className="flex gap-2 flex-wrap">
                      {" "}
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid={`button-view-artifact-${artifact.id}`}
                        onClick={() => setSelectedArtifact(artifact)}
                      >
                        {" "}
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>{" "}
                      {artifact.fileUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          data-testid={`button-download-artifact-${artifact.id}`}
                          onClick={() => {
                            const blob = new Blob([JSON.stringify(artifact, null, 2)], {
                              type: "application/json",
                            });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${artifact.title.replace(/\s+/g, "_")}.json`;
                            a.click();
                            URL.revokeObjectURL(url);
                            toast({
                              title: "Downloaded",
                              description: `"${artifact.title}" saved`,
                            });
                          }}
                        >
                          {" "}
                          <Download className="h-4 w-4 mr-1" /> Download
                        </Button>
                      )}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              {" "}
              <CardContent className="text-center py-12">
                {" "}
                <Shield className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />{" "}
                <p className="text-muted-foreground">No artifacts found</p>{" "}
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setIsArtifactDialogOpen(true)}
                  data-testid="button-create-first-artifact"
                >
                  {" "}
                  Add your first artifact
                </Button>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </TabsContent>{" "}
        <TabsContent value="ict-controls" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
              {" "}
              <div>
                {" "}
                <CardTitle>ICT Controls (DORA)</CardTitle>{" "}
                <CardDescription>Digital Operational Resilience Act ICT risk</CardDescription>{" "}
              </div>{" "}
              <Dialog open={isIctDialogOpen} onOpenChange={setIsIctDialogOpen}>
                {" "}
                <DialogTrigger asChild>
                  <Button data-testid="button-create-ict-control">
                    {" "}
                    <Plus className="h-4 w-4 mr-2" /> Add ICT Control
                  </Button>
                </DialogTrigger>{" "}
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  {" "}
                  <DialogHeader>
                    {" "}
                    <DialogTitle>Add ICT Control</DialogTitle>{" "}
                    <DialogDescription>
                      {" "}
                      Add a new DORA ICT risk management control
                    </DialogDescription>{" "}
                  </DialogHeader>{" "}
                  <Form {...ictControlForm}>
                    {" "}
                    <form
                      onSubmit={ictControlForm.handleSubmit((data) =>
                        createIctControlMutation.mutate(data),
                      )}
                      className="space-y-4"
                    >
                      {" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={ictControlForm.control}
                          name="controlId"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Control ID</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="e.g., DORA-ICT-001"
                                  {...field}
                                  data-testid="input-ict-control-id"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={ictControlForm.control}
                          name="doraArticle"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>DORA Article</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="e.g., Article 5(1)"
                                  {...field}
                                  data-testid="input-ict-dora-article"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <FormField
                        control={ictControlForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Title</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., ICT Risk Management Framework"
                                {...field}
                                data-testid="input-ict-title"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={ictControlForm.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Category</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-ict-category">
                                    {" "}
                                    <SelectValue placeholder="Select category" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  {ICT_CATEGORIES.map((cat) => (
                                    <SelectItem key={cat.value} value={cat.value}>
                                      {cat.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={ictControlForm.control}
                          name="implementationStatus"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Implementation Status</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-ict-status">
                                    {" "}
                                    <SelectValue placeholder="Select status" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  <SelectItem value="not_started">Not Started</SelectItem>{" "}
                                  <SelectItem value="in_progress">In Progress</SelectItem>{" "}
                                  <SelectItem value="compliant">Compliant</SelectItem>{" "}
                                  <SelectItem value="non_compliant">Non-Compliant</SelectItem>{" "}
                                  <SelectItem value="not_applicable">
                                    Not Applicable
                                  </SelectItem>{" "}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <FormField
                        control={ictControlForm.control}
                        name="progressPercent"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Progress (%)</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                {...field}
                                data-testid="input-ict-progress"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={ictControlForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Description</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Textarea
                                placeholder="Describe the control requirements..."
                                {...field}
                                data-testid="textarea-ict-description"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="flex justify-end gap-2">
                        {" "}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsIctDialogOpen(false)}
                        >
                          {" "}
                          Cancel
                        </Button>{" "}
                        <Button
                          type="submit"
                          disabled={createIctControlMutation.isPending}
                          data-testid="button-submit-ict-control"
                        >
                          {" "}
                          Add Control
                        </Button>{" "}
                      </div>{" "}
                    </form>{" "}
                  </Form>{" "}
                </DialogContent>{" "}
              </Dialog>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {ictControlsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                      {" "}
                      <Skeleton className="h-12 flex-1" />{" "}
                    </div>
                  ))}
                </div>
              ) : ictControls && ictControls.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Control ID</TableHead> <TableHead>Title</TableHead>{" "}
                      <TableHead>Category</TableHead> <TableHead>DORA Article</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Progress</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {ictControls.map((control) => (
                      <TableRow key={control.id} data-testid={`row-ict-control-${control.id}`}>
                        {" "}
                        <TableCell className="font-mono text-sm">
                          {control.controlId}
                        </TableCell>{" "}
                        <TableCell className="font-medium">{control.title}</TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {ICT_CATEGORIES.find((c) => c.value === control.category)?.label ||
                            control.category}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {control.doraArticle}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <ComplianceStatusBadge status={control.implementationStatus} />{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Progress value={control.progressPercent} className="w-20 h-2" />{" "}
                            <span className="text-sm text-muted-foreground">
                              {control.progressPercent}%
                            </span>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12">
                  {" "}
                  <Server className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />{" "}
                  <p className="text-muted-foreground">No ICT controls found</p>{" "}
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setIsIctDialogOpen(true)}
                    data-testid="button-create-first-ict-control"
                  >
                    {" "}
                    Add your first ICT control
                  </Button>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="travel-rule" className="mt-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
              {" "}
              <div>
                {" "}
                <CardTitle>Travel Rule Transmissions</CardTitle>{" "}
                <CardDescription>FATF Travel Rule compliance</CardDescription>{" "}
              </div>{" "}
              <Dialog open={isTravelRuleDialogOpen} onOpenChange={setIsTravelRuleDialogOpen}>
                {" "}
                <DialogTrigger asChild>
                  <Button data-testid="button-create-travel-rule">
                    {" "}
                    <Plus className="h-4 w-4 mr-2" /> Add Transmission
                  </Button>
                </DialogTrigger>{" "}
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  {" "}
                  <DialogHeader>
                    {" "}
                    <DialogTitle>Record Travel Rule Transmission</DialogTitle>{" "}
                    <DialogDescription>
                      {" "}
                      Record a new travel rule data transmission
                    </DialogDescription>{" "}
                  </DialogHeader>{" "}
                  <Form {...travelRuleForm}>
                    {" "}
                    <form
                      onSubmit={travelRuleForm.handleSubmit((data) =>
                        createTravelRuleMutation.mutate(data),
                      )}
                      className="space-y-4"
                    >
                      {" "}
                      <FormField
                        control={travelRuleForm.control}
                        name="transactionHash"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Transaction Hash</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="0x..."
                                className="font-mono"
                                {...field}
                                data-testid="input-travel-rule-hash"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={travelRuleForm.control}
                          name="originator"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Originator</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="Originator name or address"
                                  {...field}
                                  data-testid="input-travel-rule-originator"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={travelRuleForm.control}
                          name="beneficiary"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Beneficiary</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="Beneficiary name or address"
                                  {...field}
                                  data-testid="input-travel-rule-beneficiary"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={travelRuleForm.control}
                          name="amount"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Amount</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="1000.00"
                                  {...field}
                                  data-testid="input-travel-rule-amount"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={travelRuleForm.control}
                          name="currency"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Currency</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-travel-rule-currency">
                                    {" "}
                                    <SelectValue placeholder="Select currency" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  <SelectItem value="EUR">EUR</SelectItem>{" "}
                                  <SelectItem value="USD">USD</SelectItem>{" "}
                                  <SelectItem value="BTC">BTC</SelectItem>{" "}
                                  <SelectItem value="ETH">ETH</SelectItem>{" "}
                                  <SelectItem value="USDC">USDC</SelectItem>{" "}
                                  <SelectItem value="USDT">USDT</SelectItem>{" "}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={travelRuleForm.control}
                          name="counterpartyVasp"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Counterparty VASP</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="e.g., Coinbase, Binance"
                                  {...field}
                                  data-testid="input-travel-rule-vasp"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={travelRuleForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Status</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-travel-rule-status">
                                    {" "}
                                    <SelectValue placeholder="Select status" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  <SelectItem value="pending">Pending</SelectItem>{" "}
                                  <SelectItem value="sent">Sent</SelectItem>{" "}
                                  <SelectItem value="received">Received</SelectItem>{" "}
                                  <SelectItem value="confirmed">Confirmed</SelectItem>{" "}
                                  <SelectItem value="failed">Failed</SelectItem>{" "}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <div className="flex justify-end gap-2">
                        {" "}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsTravelRuleDialogOpen(false)}
                        >
                          {" "}
                          Cancel
                        </Button>{" "}
                        <Button
                          type="submit"
                          disabled={createTravelRuleMutation.isPending}
                          data-testid="button-submit-travel-rule"
                        >
                          {" "}
                          Record Transmission
                        </Button>{" "}
                      </div>{" "}
                    </form>{" "}
                  </Form>{" "}
                </DialogContent>{" "}
              </Dialog>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {travelRuleLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                      {" "}
                      <Skeleton className="h-12 flex-1" />{" "}
                    </div>
                  ))}
                </div>
              ) : travelRuleTransmissions && travelRuleTransmissions.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Transaction Hash</TableHead> <TableHead>Originator</TableHead>{" "}
                      <TableHead>Beneficiary</TableHead> <TableHead>Amount</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Counterparty VASP</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {travelRuleTransmissions.map((transmission) => (
                      <TableRow
                        key={transmission.id}
                        data-testid={`row-travel-rule-${transmission.id}`}
                      >
                        {" "}
                        <TableCell className="font-mono text-sm">
                          {" "}
                          {transmission.transactionHash.substring(0, 10)}...
                          {transmission.transactionHash.substring(
                            transmission.transactionHash.length - 8,
                          )}
                        </TableCell>{" "}
                        <TableCell>{transmission.originator}</TableCell>{" "}
                        <TableCell>{transmission.beneficiary}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          {transmission.amount} {transmission.currency}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <TravelRuleStatusBadge status={transmission.status} />{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {transmission.counterpartyVasp}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12">
                  {" "}
                  <ArrowRightLeft className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />{" "}
                  <p className="text-muted-foreground">No travel rule transmissions found</p>{" "}
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setIsTravelRuleDialogOpen(true)}
                    data-testid="button-create-first-travel-rule"
                  >
                    {" "}
                    Record your first transmission
                  </Button>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related EU regulatory compliance tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/casp-licensing">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-casp-licensing"
              >
                {" "}
                <div>
                  <p className="font-medium">CASP Licensing</p>
                  <p className="text-sm text-muted-foreground">EU digital asset licensing</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/stablecoin-reserves">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-stablecoin-reserves"
              >
                {" "}
                <div>
                  <p className="font-medium">Stablecoin Reserves</p>
                  <p className="text-sm text-muted-foreground">ART/EMT reserve monitoring</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/mica-white-paper">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-mica-white-paper"
              >
                {" "}
                <div>
                  <p className="font-medium">MiCA White Papers</p>
                  <p className="text-sm text-muted-foreground">Token disclosure documents</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/travel-rule">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-travel-rule"
              >
                {" "}
                <div>
                  <p className="font-medium">Travel Rule</p>
                  <p className="text-sm text-muted-foreground">FATF compliance transfers</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={!!selectedArtifact} onOpenChange={() => setSelectedArtifact(null)}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{selectedArtifact?.title}</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {selectedArtifact?.type} artifact — v{selectedArtifact?.version}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedArtifact && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Status</p>{" "}
                  <ArtifactStatusBadge status={selectedArtifact.status} />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Version</p>{" "}
                  <p className="text-sm">{selectedArtifact.version}</p>{" "}
                </div>{" "}
              </div>{" "}
              {selectedArtifact.description && (
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">Description</p>{" "}
                  <p className="text-sm">{selectedArtifact.description}</p>{" "}
                </div>
              )}
              <div className="flex gap-2 pt-2">
                {" "}
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditingArtifact(selectedArtifact);
                    setIsArtifactDialogOpen(true);
                    setSelectedArtifact(null);
                  }}
                >
                  {" "}
                  <Edit className="h-4 w-4 mr-2" /> Edit
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(selectedArtifact, null, 2)], {
                      type: "application/json",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${selectedArtifact.title.replace(/\s+/g, "_")}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast({
                      title: "Downloaded",
                      description: `"${selectedArtifact.title}" saved`,
                    });
                  }}
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Download
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
