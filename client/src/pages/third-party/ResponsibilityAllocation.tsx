import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
  Search,
  Eye,
  Edit,
  Trash2,
  ArrowLeft,
  FileText,
  Grid3X3,
  ChevronDown,
  ChevronRight,
  Users,
  ListChecks,
  Shield,
} from "lucide-react";
import type {
  ResponsibilityMatrix,
  ResponsibilityMatrixEntry,
  ContractTemplate,
} from "@shared/schema";
import {
  insertResponsibilityMatrixSchema,
  insertResponsibilityMatrixEntrySchema,
  insertContractTemplateSchema,
} from "@shared/schema";
import { z } from "zod";

const FRAMEWORKS = ["All", "MiCA", "GDPR", "HIPAA", "SOC 2", "ISO 27001", "DORA", "General"];

const TEMPLATE_TYPES = [
  { value: "CASP-Operator", label: "CASP-Operator" },
  { value: "Data Processing", label: "Data Processing" },
  { value: "Joint Controller", label: "Joint Controller" },
  { value: "Outsourcing", label: "Outsourcing" },
  { value: "Custody", label: "Custody" },
  { value: "Sub-Processing", label: "Sub-Processing" },
  { value: "General", label: "General" },
];

const IMPLEMENTATION_STATUSES = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "implemented", label: "Implemented" },
  { value: "verified", label: "Verified" },
];

function getStatusBadgeVariant(
  status: string,
): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "active":
    case "approved":
    case "implemented":
    case "verified":
      return "default";
    case "draft":
      return "secondary";
    case "in_progress":
    case "review":
      return "outline";
    case "archived":
    case "deprecated":
      return "destructive";
    default:
      return "secondary";
  }
}

function ImplementationStatusBadge({ status }: { status: string | null | undefined }) {
  const s = status || "not_started";
  let variant: "default" | "secondary" | "outline" | "destructive" = "secondary";
  let className = "";
  switch (s) {
    case "not_started":
      variant = "secondary";
      break;
    case "in_progress":
      variant = "outline";
      className = "border-blue-500 text-blue-600 dark:text-blue-400";
      break;
    case "implemented":
      variant = "default";
      break;
    case "verified":
      variant = "outline";
      className = "border-purple-500 text-purple-600 dark:text-purple-400";
      break;
  }
  const label = IMPLEMENTATION_STATUSES.find((is) => is.value === s)?.label || s;
  return (
    <Badge variant={variant} className={className} data-testid={`badge-impl-status-${s}`}>
      {label}
    </Badge>
  );
}

const matrixFormSchema = insertResponsibilityMatrixSchema.extend({
  title: z.string().min(1, "Title is required"),
});
type MatrixFormValues = z.infer<typeof matrixFormSchema>;

const entryFormSchema = insertResponsibilityMatrixEntrySchema.extend({
  obligationTitle: z.string().min(1, "Obligation title is required"),
  matrixId: z.string().default(""),
});
type EntryFormValues = z.infer<typeof entryFormSchema>;

const templateFormSchema = insertContractTemplateSchema.extend({
  templateName: z.string().min(1, "Template name is required"),
});
type TemplateFormValues = z.infer<typeof templateFormSchema>;

interface ClauseItem {
  title?: string;
  text?: string;
  isRequired?: boolean;
  regulatoryReference?: string;
}

export default function ResponsibilityAllocation() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("matrices");

  const [matrixFrameworkFilter, setMatrixFrameworkFilter] = useState("All");
  const [matrixSearch, setMatrixSearch] = useState("");
  const [selectedMatrixId, setSelectedMatrixId] = useState<string | null>(null);
  const [isCreateMatrixOpen, setIsCreateMatrixOpen] = useState(false);
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false);
  const [matrixToDelete, setMatrixToDelete] = useState<ResponsibilityMatrix | null>(null);
  const [showDeleteMatrixConfirm, setShowDeleteMatrixConfirm] = useState(false);

  const [templateFrameworkFilter, setTemplateFrameworkFilter] = useState("All");
  const [templateTypeFilter, setTemplateTypeFilter] = useState("All");
  const [templateSearch, setTemplateSearch] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [isCreateTemplateOpen, setIsCreateTemplateOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<ContractTemplate | null>(null);
  const [showDeleteTemplateConfirm, setShowDeleteTemplateConfirm] = useState(false);
  const [expandedClauses, setExpandedClauses] = useState<Set<number>>(new Set());

  const {
    data: matrices,
    isLoading: matricesLoading,
    isError: isErrorMatrices,
  } = useQuery<ResponsibilityMatrix[]>({
    queryKey: ["/api/responsibility-matrices"],
  });

  const {
    data: selectedMatrix,
    isLoading: selectedMatrixLoading,
    isError: isErrorSelectedMatrix,
  } = useQuery<ResponsibilityMatrix & { entries?: ResponsibilityMatrixEntry[] }>({
    queryKey: ["/api/responsibility-matrices", selectedMatrixId],
    enabled: !!selectedMatrixId,
  });

  const { data: matrixEntries } = useQuery<ResponsibilityMatrixEntry[]>({
    queryKey: ["/api/responsibility-matrices", selectedMatrixId, "entries"],
    enabled: !!selectedMatrixId,
  });

  const {
    data: templates,
    isLoading: templatesLoading,
    isError: isErrorTemplates,
  } = useQuery<ContractTemplate[]>({
    queryKey: ["/api/contract-templates"],
  });

  const {
    data: selectedTemplate,
    isLoading: selectedTemplateLoading,
    isError: isErrorSelectedTemplate,
  } = useQuery<ContractTemplate>({
    queryKey: ["/api/contract-templates", selectedTemplateId],
    enabled: !!selectedTemplateId,
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/responsibility-allocation/seed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/responsibility-matrices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/contract-templates"] });
      toast({
        title: "Data Seeded",
        description: "Sample responsibility allocation data has been loaded",
      });
    },
    onError: () => {
      toast({
        title: "Seed Failed",
        description: "Could not seed initial data.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (matrices && matrices.length === 0 && !matricesLoading && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [matrices, matricesLoading]);

  const matrixForm = useForm<MatrixFormValues>({
    resolver: zodResolver(matrixFormSchema),
    defaultValues: {
      title: "",
      framework: "",
      scope: "",
      version: "1.0",
      status: "draft",
    },
  });

  const entryForm = useForm<EntryFormValues>({
    resolver: zodResolver(entryFormSchema),
    defaultValues: {
      obligationRef: "",
      obligationTitle: "",
      obligationDescription: "",
      responsibleParty: "",
      accountableParty: "",
      consultedParties: [],
      informedParties: [],
      supervisorParty: "",
      evidenceRequired: "",
      implementationStatus: "not_started",
      matrixId: "",
    },
  });

  const templateForm = useForm<TemplateFormValues>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      templateName: "",
      templateType: "",
      framework: "",
      version: "1.0",
      status: "draft",
    },
  });

  const createMatrixMutation = useMutation({
    mutationFn: async (data: MatrixFormValues) => {
      return apiRequest("POST", "/api/responsibility-matrices", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/responsibility-matrices"] });
      setIsCreateMatrixOpen(false);
      matrixForm.reset();
      toast({ title: "Matrix Created", description: "The responsibility matrix created." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not create matrix.", variant: "destructive" });
    },
  });

  const deleteMatrixMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/responsibility-matrices/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/responsibility-matrices"] });
      if (selectedMatrixId === matrixToDelete?.id) setSelectedMatrixId(null);
      toast({ title: "Matrix Deleted", description: "The responsibility matrix deleted." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not delete matrix.", variant: "destructive" });
    },
  });

  const createEntryMutation = useMutation({
    mutationFn: async (data: EntryFormValues) => {
      return apiRequest("POST", `/api/responsibility-matrices/${selectedMatrixId}/entries`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/responsibility-matrices", selectedMatrixId, "entries"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/responsibility-matrices", selectedMatrixId],
      });
      setIsAddEntryOpen(false);
      entryForm.reset();
      toast({ title: "Entry Added", description: "The RACI entry has been added to the matrix." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not add entry.", variant: "destructive" });
    },
  });

  const deleteEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/responsibility-matrix-entries/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/responsibility-matrices", selectedMatrixId, "entries"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/responsibility-matrices", selectedMatrixId],
      });
      toast({ title: "Entry Deleted", description: "The RACI entry removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not delete entry.", variant: "destructive" });
    },
  });

  const createTemplateMutation = useMutation({
    mutationFn: async (data: TemplateFormValues) => {
      return apiRequest("POST", "/api/contract-templates", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contract-templates"] });
      setIsCreateTemplateOpen(false);
      templateForm.reset();
      toast({ title: "Template Created", description: "The contract template created." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not create template.", variant: "destructive" });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/contract-templates/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contract-templates"] });
      if (selectedTemplateId === templateToDelete?.id) setSelectedTemplateId(null);
      toast({ title: "Template Deleted", description: "The contract template deleted." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not delete template.", variant: "destructive" });
    },
  });

  const filteredMatrices = useMemo(() => {
    if (!matrices) return [];
    return matrices.filter((m) => {
      const matchesFramework =
        matrixFrameworkFilter === "All" || m.framework === matrixFrameworkFilter;
      const matchesSearch =
        !matrixSearch ||
        m.title.toLowerCase().includes(matrixSearch.toLowerCase()) ||
        (m.description || "").toLowerCase().includes(matrixSearch.toLowerCase());
      return matchesFramework && matchesSearch;
    });
  }, [matrices, matrixFrameworkFilter, matrixSearch]);

  const filteredTemplates = useMemo(() => {
    if (!templates) return [];
    return templates.filter((t) => {
      const matchesFramework =
        templateFrameworkFilter === "All" || t.framework === templateFrameworkFilter;
      const matchesType = templateTypeFilter === "All" || t.templateType === templateTypeFilter;
      const matchesSearch =
        !templateSearch ||
        t.templateName.toLowerCase().includes(templateSearch.toLowerCase()) ||
        (t.description || "").toLowerCase().includes(templateSearch.toLowerCase());
      return matchesFramework && matchesType && matchesSearch;
    });
  }, [templates, templateFrameworkFilter, templateTypeFilter, templateSearch]);

  const entries = matrixEntries || (selectedMatrix as any)?.entries || [];

  const toggleClause = (idx: number) => {
    setExpandedClauses((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  if (selectedMatrixId) {
    return (
      <div className="space-y-6">
        {" "}
        <PageBreadcrumb className="mb-4" />{" "}
        <div className="flex items-center gap-4 flex-wrap">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Go back"
            onClick={() => setSelectedMatrixId(null)}
            data-testid="button-back-matrices"
          >
            {" "}
            <ArrowLeft className="h-4 w-4" />{" "}
          </Button>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="text-matrix-title">
              {" "}
              {selectedMatrixLoading ? <Skeleton className="h-8 w-64" /> : selectedMatrix?.title}
            </h1>{" "}
            <p className="text-muted-foreground mt-1" data-testid="text-matrix-description">
              {" "}
              {selectedMatrix?.description || "No description"}
            </p>{" "}
          </div>{" "}
          <Button
            onClick={() => {
              entryForm.reset({
                obligationRef: "",
                obligationTitle: "",
                obligationDescription: "",
                responsibleParty: "",
                accountableParty: "",
                consultedParties: [],
                informedParties: [],
                supervisorParty: "",
                evidenceRequired: "",
                implementationStatus: "not_started",
                matrixId: selectedMatrixId || "",
              });
              setIsAddEntryOpen(true);
            }}
            data-testid="button-add-entry"
          >
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Add Entry
          </Button>{" "}
        </div>{" "}
        {selectedMatrixLoading ? (
          <div className="space-y-4">
            {" "}
            <Skeleton className="h-32 w-full" /> <Skeleton className="h-64 w-full" />{" "}
          </div>
        ) : (
          <>
            {" "}
            <div className="grid gap-4 md:grid-cols-4">
              {" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Framework</CardTitle>{" "}
                  <Shield className="h-4 w-4 text-muted-foreground" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-lg font-semibold" data-testid="text-matrix-framework">
                    {selectedMatrix?.framework || "General"}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Version</CardTitle>{" "}
                  <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-lg font-semibold" data-testid="text-matrix-version">
                    {selectedMatrix?.version || "1.0"}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Status</CardTitle>{" "}
                  <ListChecks className="h-4 w-4 text-muted-foreground" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Badge
                    variant={getStatusBadgeVariant(selectedMatrix?.status || "draft")}
                    data-testid="badge-matrix-status"
                  >
                    {" "}
                    {selectedMatrix?.status || "draft"}
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Entries</CardTitle>{" "}
                  <Grid3X3 className="h-4 w-4 text-muted-foreground" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-lg font-semibold" data-testid="text-entry-count">
                    {entries.length}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            {selectedMatrix?.parties &&
              Array.isArray(selectedMatrix.parties) &&
              (selectedMatrix.parties as any[]).length > 0 && (
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg">Parties</CardTitle>{" "}
                    <CardDescription>
                      Stakeholders and their roles in this matrix
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex flex-wrap gap-2">
                      {" "}
                      {(selectedMatrix.parties as any[]).map((party: any, idx: number) => (
                        <Badge key={idx} variant="outline" data-testid={`badge-party-${idx}`}>
                          {" "}
                          <Users className="h-3 w-3 mr-1" />{" "}
                          {typeof party === "string"
                            ? party
                            : party.name || party.role || JSON.stringify(party)}
                          {party.role && typeof party !== "string" && (
                            <span className="ml-1 text-muted-foreground">({party.role})</span>
                          )}
                        </Badge>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">RACI Table</CardTitle>{" "}
                <CardDescription>Responsibility assignment matrix</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {entries.length === 0 ? (
                  <div
                    className="text-center py-8 text-muted-foreground"
                    data-testid="text-no-entries"
                  >
                    {" "}
                    No entries in this matrix yet. Add an entry to get started.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    {" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Obligation</TableHead> <TableHead>Ref</TableHead>{" "}
                          <TableHead>Responsible</TableHead> <TableHead>Accountable</TableHead>{" "}
                          <TableHead>Consulted</TableHead> <TableHead>Informed</TableHead>{" "}
                          <TableHead>Supervisor</TableHead> <TableHead>Status</TableHead>{" "}
                          <TableHead className="w-[60px]">Actions</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {entries.map((entry: ResponsibilityMatrixEntry) => (
                          <TableRow key={entry.id} data-testid={`row-entry-${entry.id}`}>
                            {" "}
                            <TableCell
                              className="font-medium max-w-[200px] truncate"
                              title={entry.obligationTitle}
                            >
                              {" "}
                              {entry.obligationTitle}
                            </TableCell>{" "}
                            <TableCell className="text-muted-foreground text-sm">
                              {" "}
                              {entry.obligationRef || "-"}
                            </TableCell>{" "}
                            <TableCell data-testid={`cell-responsible-${entry.id}`}>
                              {" "}
                              {entry.responsibleParty || "-"}
                            </TableCell>{" "}
                            <TableCell data-testid={`cell-accountable-${entry.id}`}>
                              {" "}
                              {entry.accountableParty || "-"}
                            </TableCell>{" "}
                            <TableCell data-testid={`cell-consulted-${entry.id}`}>
                              {" "}
                              {entry.consultedParties?.join(", ") || "-"}
                            </TableCell>{" "}
                            <TableCell data-testid={`cell-informed-${entry.id}`}>
                              {" "}
                              {entry.informedParties?.join(", ") || "-"}
                            </TableCell>{" "}
                            <TableCell data-testid={`cell-supervisor-${entry.id}`}>
                              {" "}
                              {entry.supervisorParty || "-"}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <ImplementationStatusBadge status={entry.implementationStatus} />{" "}
                            </TableCell>{" "}
                            <TableCell>
                              {" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => deleteEntryMutation.mutate(entry.id)}
                                data-testid={`button-delete-entry-${entry.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </TableCell>{" "}
                          </TableRow>
                        ))}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </>
        )}
        <Dialog open={isAddEntryOpen} onOpenChange={setIsAddEntryOpen}>
          {" "}
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Add RACI Entry</DialogTitle>{" "}
              <DialogDescription>
                Add a new obligation entry to the responsibility matrix
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...entryForm}>
              {" "}
              <form
                onSubmit={entryForm.handleSubmit((data) =>
                  createEntryMutation.mutate({ ...data, matrixId: selectedMatrixId || "" }),
                )}
                className="space-y-4"
              >
                {" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <FormField
                    control={entryForm.control}
                    name="obligationRef"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Obligation Reference</FormLabel>{" "}
                        <FormControl>
                          <Input
                            placeholder="e.g., Art. 73(1)"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-obligation-ref"
                          />
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={entryForm.control}
                    name="obligationTitle"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Obligation Title</FormLabel>{" "}
                        <FormControl>
                          <Input
                            placeholder="e.g., Client Asset Segregation"
                            {...field}
                            data-testid="input-obligation-title"
                          />
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <FormField
                  control={entryForm.control}
                  name="obligationDescription"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Description</FormLabel>{" "}
                      <FormControl>
                        <Textarea
                          placeholder="Describe the obligation..."
                          {...field}
                          value={field.value || ""}
                          data-testid="input-obligation-description"
                        />
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <FormField
                    control={entryForm.control}
                    name="responsibleParty"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Responsible Party</FormLabel>{" "}
                        <FormControl>
                          <Input
                            placeholder="e.g., Custodian"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-responsible-party"
                          />
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={entryForm.control}
                    name="accountableParty"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Accountable Party</FormLabel>{" "}
                        <FormControl>
                          <Input
                            placeholder="e.g., CASP Board"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-accountable-party"
                          />
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Consulted Parties</Label>{" "}
                    <Input
                      placeholder="Comma-separated, e.g., Legal, Risk"
                      onChange={(e) =>
                        entryForm.setValue(
                          "consultedParties",
                          e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        )
                      }
                      data-testid="input-consulted-parties"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Informed Parties</Label>{" "}
                    <Input
                      placeholder="Comma-separated, e.g., Audit, Compliance"
                      onChange={(e) =>
                        entryForm.setValue(
                          "informedParties",
                          e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        )
                      }
                      data-testid="input-informed-parties"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <FormField
                    control={entryForm.control}
                    name="supervisorParty"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Supervisor Party</FormLabel>{" "}
                        <FormControl>
                          <Input
                            placeholder="e.g., NCA"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-supervisor-party"
                          />
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={entryForm.control}
                    name="implementationStatus"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Implementation Status</FormLabel>{" "}
                        <Select onValueChange={field.onChange} value={field.value || "not_started"}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-implementation-status">
                              {" "}
                              <SelectValue placeholder="Select status" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            {IMPLEMENTATION_STATUSES.map((s) => (
                              <SelectItem key={s.value} value={s.value}>
                                {s.label}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <FormField
                  control={entryForm.control}
                  name="evidenceRequired"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Evidence Required</FormLabel>{" "}
                      <FormControl>
                        <Textarea
                          placeholder="Describe evidence requirements..."
                          {...field}
                          value={field.value || ""}
                          data-testid="input-evidence-required"
                        />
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
                    onClick={() => setIsAddEntryOpen(false)}
                    data-testid="button-cancel-entry"
                  >
                    Cancel
                  </Button>{" "}
                  <Button
                    type="submit"
                    disabled={createEntryMutation.isPending}
                    data-testid="button-submit-entry"
                  >
                    {" "}
                    {createEntryMutation.isPending ? "Adding..." : "Add Entry"}
                  </Button>{" "}
                </DialogFooter>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>
    );
  }

  if (selectedTemplateId) {
    const clauseList: ClauseItem[] = Array.isArray((selectedTemplate as any)?.clauses)
      ? (selectedTemplate as any).clauses
      : [];
    const respMapping = (selectedTemplate as any)?.responsibilityMapping;

    return (
      <div className="space-y-6">
        {" "}
        <PageBreadcrumb className="mb-4" />{" "}
        <div className="flex items-center gap-4 flex-wrap">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Go back"
            onClick={() => {
              setSelectedTemplateId(null);
              setExpandedClauses(new Set());
            }}
            data-testid="button-back-templates"
          >
            {" "}
            <ArrowLeft className="h-4 w-4" />{" "}
          </Button>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="text-template-name">
              {" "}
              {selectedTemplateLoading ? (
                <Skeleton className="h-8 w-64" />
              ) : (
                selectedTemplate?.templateName
              )}
            </h1>{" "}
            <p className="text-muted-foreground mt-1" data-testid="text-template-description">
              {" "}
              {selectedTemplate?.description || "No description"}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        {selectedTemplateLoading ? (
          <div className="space-y-4">
            {" "}
            <Skeleton className="h-32 w-full" /> <Skeleton className="h-64 w-full" />{" "}
          </div>
        ) : (
          <>
            {" "}
            <div className="grid gap-4 md:grid-cols-4">
              {" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Type</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Badge variant="outline" data-testid="badge-template-type">
                    {selectedTemplate?.templateType || "General"}
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Framework</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Badge variant="secondary" data-testid="badge-template-framework">
                    {selectedTemplate?.framework || "General"}
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Version</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="text-lg font-semibold" data-testid="text-template-version">
                    {selectedTemplate?.version || "1.0"}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  {" "}
                  <CardTitle className="text-sm font-medium">Status</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Badge
                    variant={getStatusBadgeVariant(selectedTemplate?.status || "draft")}
                    data-testid="badge-template-status"
                  >
                    {" "}
                    {selectedTemplate?.status || "draft"}
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Clauses ({clauseList.length})</CardTitle>{" "}
                <CardDescription>Contract clauses and regulatory references</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-2">
                {" "}
                {clauseList.length === 0 ? (
                  <div
                    className="text-center py-8 text-muted-foreground"
                    data-testid="text-no-clauses"
                  >
                    {" "}
                    No clauses defined for this template.
                  </div>
                ) : (
                  clauseList.map((clause, idx) => (
                    <div key={idx} className="border rounded-md" data-testid={`card-clause-${idx}`}>
                      {" "}
                      <button
                        className="w-full flex items-center justify-between gap-2 p-3 text-left"
                        onClick={() => toggleClause(idx)}
                        data-testid={`button-toggle-clause-${idx}`}
                      >
                        {" "}
                        <div className="flex items-center gap-2 flex-wrap">
                          {" "}
                          <span className="font-medium">
                            {clause.title || `Clause ${idx + 1}`}
                          </span>{" "}
                          {clause.isRequired && (
                            <Badge variant="default" className="text-xs">
                              Required
                            </Badge>
                          )}
                          {clause.regulatoryReference && (
                            <span className="text-xs text-muted-foreground">
                              {clause.regulatoryReference}
                            </span>
                          )}
                        </div>{" "}
                        {expandedClauses.has(idx) ? (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0" />
                        )}
                      </button>{" "}
                      {expandedClauses.has(idx) && (
                        <div className="p-3 pt-0 border-t">
                          {" "}
                          <p
                            className="text-sm text-muted-foreground whitespace-pre-wrap"
                            data-testid={`text-clause-content-${idx}`}
                          >
                            {" "}
                            {clause.text || "No clause text provided."}
                          </p>{" "}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>{" "}
            </Card>{" "}
            {respMapping &&
              typeof respMapping === "object" &&
              Object.keys(respMapping as object).length > 0 && (
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg">Responsibility Mapping</CardTitle>{" "}
                    <CardDescription>
                      Mapping of responsibilities across parties
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="overflow-x-auto">
                      {" "}
                      <Table>
                        {" "}
                        <TableHeader>
                          {" "}
                          <TableRow>
                            {" "}
                            <TableHead>Key</TableHead> <TableHead>Value</TableHead>{" "}
                          </TableRow>{" "}
                        </TableHeader>{" "}
                        <TableBody>
                          {" "}
                          {Object.entries(respMapping as Record<string, any>).map(
                            ([key, value]) => (
                              <TableRow key={key}>
                                {" "}
                                <TableCell className="font-medium">{key}</TableCell>{" "}
                                <TableCell className="text-muted-foreground">
                                  {typeof value === "string" ? value : JSON.stringify(value)}
                                </TableCell>{" "}
                              </TableRow>
                            ),
                          )}
                        </TableBody>{" "}
                      </Table>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <PageBreadcrumb className="mb-4" />{" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Responsibility Allocation
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="text-page-description">
            RACI matrices, contractual templates
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} data-testid="tabs-responsibility">
        {" "}
        <TabsList data-testid="tabs-list">
          {" "}
          <TabsTrigger value="matrices" data-testid="tab-matrices">
            {" "}
            <Grid3X3 className="h-4 w-4 mr-2" /> Responsibility Matrices
          </TabsTrigger>{" "}
          <TabsTrigger value="templates" data-testid="tab-templates">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Contract Templates
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="matrices" className="space-y-4">
          {" "}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search matrices..."
                  value={matrixSearch}
                  onChange={(e) => setMatrixSearch(e.target.value)}
                  className="pl-9 w-[250px]"
                  data-testid="input-search-matrices"
                />{" "}
              </div>{" "}
              <Select value={matrixFrameworkFilter} onValueChange={setMatrixFrameworkFilter}>
                {" "}
                <SelectTrigger className="w-[160px]" data-testid="select-matrix-framework-filter">
                  {" "}
                  <SelectValue placeholder="Framework" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {FRAMEWORKS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Button
              onClick={() => {
                matrixForm.reset({
                  title: "",
                  framework: "",
                  scope: "",
                  version: "1.0",
                  status: "draft",
                });
                setIsCreateMatrixOpen(true);
              }}
              data-testid="button-create-matrix"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Create Matrix
            </Button>{" "}
          </div>{" "}
          {matricesLoading || seedMutation.isPending ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredMatrices.length === 0 ? (
            <Card>
              {" "}
              <CardContent className="p-12 text-center">
                {" "}
                <Grid3X3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                <h3 className="text-lg font-medium mb-2">No matrices found</h3>{" "}
                <p className="text-muted-foreground">
                  Create a new responsibility matrix or adjust
                </p>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {filteredMatrices.map((matrix) => {
                const partyCount = Array.isArray(matrix.parties)
                  ? (matrix.parties as any[]).length
                  : 0;
                return (
                  <Card key={matrix.id} data-testid={`card-matrix-${matrix.id}`}>
                    {" "}
                    <CardHeader>
                      {" "}
                      <div className="flex items-start justify-between gap-2">
                        {" "}
                        <CardTitle className="text-base leading-tight">
                          {matrix.title}
                        </CardTitle>{" "}
                        <Badge
                          variant={getStatusBadgeVariant(matrix.status || "draft")}
                          data-testid={`badge-matrix-status-${matrix.id}`}
                        >
                          {" "}
                          {matrix.status || "draft"}
                        </Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        {" "}
                        {matrix.framework && (
                          <Badge variant="secondary" data-testid={`badge-framework-${matrix.id}`}>
                            {matrix.framework}
                          </Badge>
                        )}
                        {matrix.scope && (
                          <Badge variant="outline" data-testid={`badge-scope-${matrix.id}`}>
                            {matrix.scope}
                          </Badge>
                        )}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        {" "}
                        <span className="flex items-center gap-1">
                          {" "}
                          <Users className="h-3 w-3" /> {partyCount} parties
                        </span>{" "}
                        <span className="flex items-center gap-1">
                          {" "}
                          <ListChecks className="h-3 w-3" /> {matrix.version || "1.0"}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedMatrixId(matrix.id)}
                          data-testid={`button-view-matrix-${matrix.id}`}
                        >
                          {" "}
                          <Eye className="h-3 w-3 mr-1" /> View
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            matrixForm.reset({
                              title: matrix.title,
                              description: matrix.description || "",
                              framework: matrix.framework || "",
                              scope: matrix.scope || "",
                              version: matrix.version || "1.0",
                              status: matrix.status || "draft",
                            });
                            setIsCreateMatrixOpen(true);
                          }}
                          data-testid={`button-edit-matrix-${matrix.id}`}
                        >
                          {" "}
                          <Edit className="h-3 w-3 mr-1" /> Edit
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Go back"
                          onClick={() => {
                            setMatrixToDelete(matrix);
                            setShowDeleteMatrixConfirm(true);
                          }}
                          data-testid={`button-delete-matrix-${matrix.id}`}
                        >
                          {" "}
                          <Trash2 className="h-3 w-3" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>{" "}
        <TabsContent value="templates" className="space-y-4">
          {" "}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search templates..."
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  className="pl-9 w-[250px]"
                  data-testid="input-search-templates"
                />{" "}
              </div>{" "}
              <Select value={templateFrameworkFilter} onValueChange={setTemplateFrameworkFilter}>
                {" "}
                <SelectTrigger className="w-[160px]" data-testid="select-template-framework-filter">
                  {" "}
                  <SelectValue placeholder="Framework" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {FRAMEWORKS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={templateTypeFilter} onValueChange={setTemplateTypeFilter}>
                {" "}
                <SelectTrigger className="w-[160px]" data-testid="select-template-type-filter">
                  {" "}
                  <SelectValue placeholder="Type" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="All">All Types</SelectItem>{" "}
                  {TEMPLATE_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Button
              onClick={() => {
                templateForm.reset({
                  templateName: "",
                  templateType: "",
                  framework: "",
                  version: "1.0",
                  status: "draft",
                });
                setIsCreateTemplateOpen(true);
              }}
              data-testid="button-create-template"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Create Template
            </Button>{" "}
          </div>{" "}
          {templatesLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-32 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredTemplates.length === 0 ? (
            <Card>
              {" "}
              <CardContent className="p-12 text-center">
                {" "}
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                <h3 className="text-lg font-medium mb-2">No templates found</h3>{" "}
                <p className="text-muted-foreground">Create a new contract template or</p>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {filteredTemplates.map((template) => {
                const clauseCount = Array.isArray(template.clauses)
                  ? (template.clauses as any[]).length
                  : 0;
                return (
                  <Card key={template.id} data-testid={`card-template-${template.id}`}>
                    {" "}
                    <CardHeader>
                      {" "}
                      <div className="flex items-start justify-between gap-2">
                        {" "}
                        <CardTitle className="text-base leading-tight">
                          {template.templateName}
                        </CardTitle>{" "}
                        <Badge
                          variant={getStatusBadgeVariant(template.status || "draft")}
                          data-testid={`badge-template-status-${template.id}`}
                        >
                          {" "}
                          {template.status || "draft"}
                        </Badge>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        {" "}
                        {template.templateType && (
                          <Badge variant="outline" data-testid={`badge-type-${template.id}`}>
                            {template.templateType}
                          </Badge>
                        )}
                        {template.framework && (
                          <Badge
                            variant="secondary"
                            data-testid={`badge-tpl-framework-${template.id}`}
                          >
                            {template.framework}
                          </Badge>
                        )}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        {" "}
                        <span>v{template.version || "1.0"}</span>{" "}
                        <span>{clauseCount} clauses</span>{" "}
                      </div>{" "}
                      {template.description && (
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {template.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedTemplateId(template.id)}
                          data-testid={`button-view-template-${template.id}`}
                        >
                          {" "}
                          <Eye className="h-3 w-3 mr-1" /> View
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            templateForm.reset({
                              templateName: template.templateName,
                              templateType: template.templateType || "",
                              framework: template.framework || "",
                              description: template.description || "",
                              version: template.version || "1.0",
                              status: template.status || "draft",
                            });
                            setIsCreateTemplateOpen(true);
                          }}
                          data-testid={`button-edit-template-${template.id}`}
                        >
                          {" "}
                          <Edit className="h-3 w-3 mr-1" /> Edit
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Go back"
                          onClick={() => {
                            setTemplateToDelete(template);
                            setShowDeleteTemplateConfirm(true);
                          }}
                          data-testid={`button-delete-template-${template.id}`}
                        >
                          {" "}
                          <Trash2 className="h-3 w-3" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isCreateMatrixOpen} onOpenChange={setIsCreateMatrixOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create Responsibility Matrix</DialogTitle>{" "}
            <DialogDescription>
              Define a new RACI responsibility matrix for compliance obligations
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...matrixForm}>
            {" "}
            <form
              onSubmit={matrixForm.handleSubmit((data) => createMatrixMutation.mutate(data))}
              className="space-y-4"
            >
              {" "}
              <FormField
                control={matrixForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Title</FormLabel>{" "}
                    <FormControl>
                      <Input
                        placeholder="e.g., MiCA CASP Custody Obligations"
                        {...field}
                        data-testid="input-matrix-title"
                      />
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={matrixForm.control}
                name="framework"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Framework</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-matrix-framework">
                          {" "}
                          <SelectValue placeholder="Select framework" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {FRAMEWORKS.filter((f) => f !== "All").map((f) => (
                          <SelectItem key={f} value={f}>
                            {f}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={matrixForm.control}
                name="scope"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Scope</FormLabel>{" "}
                    <FormControl>
                      <Input
                        placeholder="e.g., Custody Services, Data Processing"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-matrix-scope"
                      />
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={matrixForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      <Textarea
                        placeholder="Describe the matrix purpose..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-matrix-description"
                      />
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
                  onClick={() => setIsCreateMatrixOpen(false)}
                  data-testid="button-cancel-matrix"
                >
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMatrixMutation.isPending}
                  data-testid="button-submit-matrix"
                >
                  {" "}
                  {createMatrixMutation.isPending ? "Creating..." : "Create Matrix"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isCreateTemplateOpen} onOpenChange={setIsCreateTemplateOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create Contract Template</DialogTitle>{" "}
            <DialogDescription>
              Define a new contract template for compliance agreements
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...templateForm}>
            {" "}
            <form
              onSubmit={templateForm.handleSubmit((data) => createTemplateMutation.mutate(data))}
              className="space-y-4"
            >
              {" "}
              <FormField
                control={templateForm.control}
                name="templateName"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Template Name</FormLabel>{" "}
                    <FormControl>
                      <Input
                        placeholder="e.g., CASP-Operator Custody Agreement"
                        {...field}
                        data-testid="input-template-name"
                      />
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={templateForm.control}
                name="templateType"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Template Type</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-template-type">
                          {" "}
                          <SelectValue placeholder="Select type" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {TEMPLATE_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={templateForm.control}
                name="framework"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Framework</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-template-framework">
                          {" "}
                          <SelectValue placeholder="Select framework" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {FRAMEWORKS.filter((f) => f !== "All").map((f) => (
                          <SelectItem key={f} value={f}>
                            {f}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={templateForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      <Textarea
                        placeholder="Describe the template purpose..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-template-description"
                      />
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={templateForm.control}
                name="version"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Version</FormLabel>{" "}
                    <FormControl>
                      <Input
                        placeholder="e.g., 1.0"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-template-version"
                      />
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
                  onClick={() => setIsCreateTemplateOpen(false)}
                  data-testid="button-cancel-template"
                >
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createTemplateMutation.isPending}
                  data-testid="button-submit-template"
                >
                  {" "}
                  {createTemplateMutation.isPending ? "Creating..." : "Create Template"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <ConfirmDialog
        open={showDeleteMatrixConfirm}
        onOpenChange={setShowDeleteMatrixConfirm}
        title="Delete Matrix"
        description={`Are you sure you want to delete "${matrixToDelete?.title}"? This action cannot be undone.`}
        onConfirm={() => {
          if (matrixToDelete) {
            deleteMatrixMutation.mutate(matrixToDelete.id);
          }
          setShowDeleteMatrixConfirm(false);
          setMatrixToDelete(null);
        }}
      />{" "}
      <ConfirmDialog
        open={showDeleteTemplateConfirm}
        onOpenChange={setShowDeleteTemplateConfirm}
        title="Delete Template"
        description={`Are you sure you want to delete "${templateToDelete?.templateName}"? This action cannot be undone.`}
        onConfirm={() => {
          if (templateToDelete) {
            deleteTemplateMutation.mutate(templateToDelete.id);
          }
          setShowDeleteTemplateConfirm(false);
          setTemplateToDelete(null);
        }}
      />{" "}
    </div>
  );
}
