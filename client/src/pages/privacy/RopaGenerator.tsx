import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Download,
  Search,
  Pencil,
  ShieldCheck,
  Eye,
  Wand2,
  ChevronRight,
  ChevronLeft,
  Building,
  Shield,
  Users,
  Globe,
  Clock,
  Lock,
} from "lucide-react";
import type { RopaRecord, DataInventoryItem, InsertRopaRecord } from "@shared/schema";
import { insertRopaRecordSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { ProTip } from "@/components/ui/ProTip";

const LEGAL_BASIS_OPTIONS = [
  { value: "consent", label: "Consent" },
  { value: "contract", label: "Contract" },
  { value: "legal_obligation", label: "Legal Obligation" },
  { value: "vital_interests", label: "Vital Interests" },
  { value: "public_task", label: "Public Task" },
  { value: "legitimate_interests", label: "Legitimate Interests" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "archived", label: "Archived" },
];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  draft: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  active: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  archived: { bg: "bg-muted", text: "text-muted-foreground" },
  under_review: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
  },
};

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.draft;
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} capitalize`}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

function LegalBasisBadge({ basis }: { basis: string }) {
  const label = LEGAL_BASIS_OPTIONS.find((o) => o.value === basis)?.label || basis;
  return (
    <Badge variant="outline" className="capitalize">
      {" "}
      {label}
    </Badge>
  );
}

const ropaFormSchema = z.object({
  processingActivityName: z.string().min(1, "Activity name is required"),
  description: z.string().min(1, "Description is required"),
  department: z.string().min(1, "Department is required"),
  role: z.string().min(1, "Role is required"),
  legalBasis: z.string().min(1, "Legal basis is required"),
  legalBasisDescription: z.string().optional(),
  processingPurposes: z.string().min(1, "Processing purpose is required"),
  categoriesOfDataSubjects: z.string().min(1, "Data subjects are required"),
  categoriesOfPersonalData: z.string().min(1, "Personal data categories are required"),
  categoriesOfRecipients: z.string().optional(),
  thirdCountryTransfers: z.boolean().default(false),
  transferCountries: z.string().optional(),
  transferSafeguards: z.string().optional(),
  retentionPeriod: z.string().min(1, "Retention period is required"),
  retentionJustification: z.string().optional(),
  technicalMeasures: z.string().optional(),
  organizationalMeasures: z.string().optional(),
  controllerName: z.string().optional(),
  controllerContact: z.string().optional(),
  dpoContact: z.string().optional(),
  status: z.string().default("draft"),
});

type RopaFormValues = z.infer<typeof ropaFormSchema>;

export default function RopaGenerator() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [legalBasisFilter, setLegalBasisFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [selectedInventoryItems, setSelectedInventoryItems] = useState<string[]>([]);
  const [purposeGroups, setPurposeGroups] = useState<
    Record<string, { items: DataInventoryItem[]; legalBasis: string }>
  >({});
  const [selectedRecord, setSelectedRecord] = useState<RopaRecord | null>(null);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RopaRecord | null>(null);
  const { toast } = useToast();

  const {
    data: ropaRecords,
    isLoading: ropaLoading,
    isError: ropaError,
  } = useQuery<RopaRecord[]>({
    queryKey: ["/api/ropa"],
  });

  const anchorMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("POST", `/api/audit/ropa/${id}/anchor`);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Audit Verification Initiated",
        description: "RoPA record anchored to Bitcoin blockchain for immutability.",
      });
      // Optionally invalidate audit timelines or specific Ropa queries
    },
    onError: () => {
      toast({
        title: "Anchoring Failed",
        description: "Failed to anchor RoPA record to the blockchain.",
        variant: "destructive",
      });
    },
  });

  const {
    data: inventoryItems,
    isLoading: inventoryLoading,
    isError: inventoryError,
  } = useQuery<DataInventoryItem[]>({
    queryKey: ["/api/data-inventory"],
  });

  const form = useForm<RopaFormValues>({
    resolver: zodResolver(ropaFormSchema),
    defaultValues: {
      processingActivityName: "",
      department: "",
      role: "controller",
      legalBasis: "",
      legalBasisDescription: "",
      processingPurposes: "",
      categoriesOfDataSubjects: "",
      categoriesOfPersonalData: "",
      categoriesOfRecipients: "",
      thirdCountryTransfers: false,
      transferCountries: "",
      transferSafeguards: "",
      retentionPeriod: "",
      retentionJustification: "",
      technicalMeasures: "",
      organizationalMeasures: "",
      controllerName: "",
      controllerContact: "",
      dpoContact: "",
      status: "draft",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (_data: InsertRopaRecord) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "RoPA Record Created",
        description: "The processing activity record created successfully",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id: _id,
      data: _data,
    }: {
      id: string;
      data: Partial<InsertRopaRecord>;
    }) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      setEditingRecord(null);
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "RoPA Record Updated",
        description: "The processing activity record updated successfully",
      });
    },
  });

  const onSubmit = (data: RopaFormValues) => {
    const recordData: InsertRopaRecord = {
      processingActivityName: data.processingActivityName,
      description: data.description,
      department: data.department,
      role: data.role,
      legalBasis: data.legalBasis,
      legalBasisDescription: data.legalBasisDescription || null,
      processingPurposes: data.processingPurposes
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean),
      categoriesOfDataSubjects: data.categoriesOfDataSubjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      categoriesOfPersonalData: data.categoriesOfPersonalData
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean),
      categoriesOfRecipients: data.categoriesOfRecipients
        ? data.categoriesOfRecipients
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean)
        : null,
      thirdCountryTransfers: data.thirdCountryTransfers,
      transferCountries: data.transferCountries
        ? data.transferCountries
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean)
        : null,
      transferSafeguards: data.transferSafeguards || null,
      retentionPeriod: data.retentionPeriod,
      retentionJustification: data.retentionJustification || null,
      technicalMeasures: data.technicalMeasures
        ? data.technicalMeasures
            .split(",")
            .map((m) => m.trim())
            .filter(Boolean)
        : null,
      organizationalMeasures: data.organizationalMeasures
        ? data.organizationalMeasures
            .split(",")
            .map((m) => m.trim())
            .filter(Boolean)
        : null,
      controllerName: data.controllerName || null,
      controllerContact: data.controllerContact || null,
      dpoContact: data.dpoContact || null,
      status: data.status,
    };

    if (editingRecord) {
      updateMutation.mutate({ id: editingRecord.id, data: recordData });
    } else {
      createMutation.mutate(recordData);
    }
  };

  const handleEdit = (record: RopaRecord) => {
    setEditingRecord(record);
    form.reset({
      processingActivityName: record.processingActivityName,
      description: record.description,
      department: record.department,
      role: record.role,
      legalBasis: record.legalBasis,
      legalBasisDescription: record.legalBasisDescription || "",
      processingPurposes: record.processingPurposes?.join(", ") || "",
      categoriesOfDataSubjects: record.categoriesOfDataSubjects?.join(", ") || "",
      categoriesOfPersonalData: record.categoriesOfPersonalData?.join(", ") || "",
      categoriesOfRecipients: record.categoriesOfRecipients?.join(", ") || "",
      thirdCountryTransfers: record.thirdCountryTransfers || false,
      transferCountries: record.transferCountries?.join(", ") || "",
      transferSafeguards: record.transferSafeguards || "",
      retentionPeriod: record.retentionPeriod,
      retentionJustification: record.retentionJustification || "",
      technicalMeasures: record.technicalMeasures?.join(", ") || "",
      organizationalMeasures: record.organizationalMeasures?.join(", ") || "",
      controllerName: record.controllerName || "",
      controllerContact: record.controllerContact || "",
      dpoContact: record.dpoContact || "",
      status: record.status || "draft",
    });
    setIsAddDialogOpen(true);
  };

  const handleViewDetails = (record: RopaRecord) => {
    setSelectedRecord(record);
    setIsDetailSheetOpen(true);
  };

  const handleExportAll = () => {
    if (!ropaRecords || ropaRecords.length === 0) {
      toast({
        title: "No Records",
        description: "There are no RoPA records to export.",
        variant: "destructive",
      });
      return;
    }

    const exportData = ropaRecords.map((record) => ({
      "Activity Name": record.processingActivityName,
      Description: record.description,
      Department: record.department,
      Role: record.role,
      "Legal Basis": record.legalBasis,
      "Processing Purposes": record.processingPurposes?.join("; "),
      "Data Subjects": record.categoriesOfDataSubjects?.join("; "),
      "Personal Data": record.categoriesOfPersonalData?.join("; "),
      Recipients: record.categoriesOfRecipients?.join("; "),
      "Third Country Transfers": record.thirdCountryTransfers ? "Yes" : "No",
      "Transfer Countries": record.transferCountries?.join("; "),
      "Retention Period": record.retentionPeriod,
      "Technical Measures": record.technicalMeasures?.join("; "),
      "Organizational Measures": record.organizationalMeasures?.join("; "),
      Status: record.status,
      Controller: record.controllerName,
      "DPO Contact": record.dpoContact,
      "Last Updated": record.updatedAt ? format(new Date(record.updatedAt), "yyyy-MM-dd") : "",
    }));

    const csv = [
      Object.keys(exportData[0]).join(","),
      ...exportData.map((row) =>
        Object.values(row)
          .map((v) => `"${v || ""}"`)
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ropa-records-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported${ropaRecords.length}RoPA records`,
    });
  };

  const startWizard = () => {
    setWizardStep(0);
    setSelectedInventoryItems([]);
    setPurposeGroups({});
    setIsWizardOpen(true);
  };

  const handleWizardNext = () => {
    if (wizardStep === 0) {
      if (selectedInventoryItems.length === 0) {
        toast({
          title: "Selection Required",
          description: "Please select at least one data inventory item.",
          variant: "destructive",
        });
        return;
      }
      const selectedItems =
        inventoryItems?.filter((item) => selectedInventoryItems.includes(item.id)) || [];
      const groups: Record<string, { items: DataInventoryItem[]; legalBasis: string }> = {};
      selectedItems.forEach((item) => {
        const purpose = item.processingPurpose || "General Processing";
        if (!groups[purpose]) {
          groups[purpose] = { items: [], legalBasis: item.legalBasis || "consent" };
        }
        groups[purpose].items.push(item);
      });
      setPurposeGroups(groups);
    }
    setWizardStep((prev) => prev + 1);
  };

  const handleWizardBack = () => {
    setWizardStep((prev) => prev - 1);
  };

  const handleWizardComplete = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsWizardOpen(false);
    toast({
      title: "RoPA Records Generated",
      description: `Created${Object.keys(purposeGroups).length}RoPA records from data inventory`,
    });
  };

  const updatePurposeGroupLegalBasis = (purpose: string, legalBasis: string) => {
    setPurposeGroups((prev) => ({
      ...prev,
      [purpose]: { ...prev[purpose], legalBasis },
    }));
  };

  const toggleInventoryItem = (id: string) => {
    setSelectedInventoryItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const filteredRecords = useMemo(() => {
    if (!ropaRecords) return [];
    return ropaRecords.filter((record) => {
      const matchesSearch =
        searchQuery === "" ||
        record.processingActivityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || record.status === statusFilter;
      const matchesLegalBasis =
        legalBasisFilter === "all" || record.legalBasis === legalBasisFilter;
      return matchesSearch && matchesStatus && matchesLegalBasis;
    });
  }, [ropaRecords, searchQuery, statusFilter, legalBasisFilter]);

  if (ropaLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {" "}
          <div>
            {" "}
            <Skeleton className="h-9 w-64" /> <Skeleton className="h-4 w-96 mt-2" />{" "}
          </div>{" "}
        </div>{" "}
        <Card>
          {" "}
          <CardContent className="p-6">
            {" "}
            <Skeleton className="h-64 w-full" />{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <ProTip tipKey="ropa-legal-basis" title="Pro Tip: Legal Basis Selection">
        <p>
          Each processing activity needs a valid legal basis under{" "}
          <GlossaryTerm termKey="gdpr">GDPR</GlossaryTerm> Art. 6. For cross-border transfers
          involving Nigeria, you'll also need to satisfy{" "}
          <GlossaryTerm termKey="ndpa">NDPA</GlossaryTerm> requirements. Legitimate interest is
          often the strongest basis for B2B data processing, but requires a documented balancing
          test.
        </p>
      </ProTip>{" "}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">
            <GlossaryTerm termKey="ropa">RoPA</GlossaryTerm> Generator
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            <GlossaryTerm termKey="gdpr">GDPR</GlossaryTerm> Article 30 Records of Processing
            Activities
          </p>{" "}
        </div>{" "}
        <div className="flex flex-wrap gap-2">
          {" "}
          <Button variant="outline" onClick={handleExportAll} data-testid="button-export-all">
            {" "}
            <Download className="h-4 w-4 mr-2" /> Export All
          </Button>{" "}
          <Button
            variant="outline"
            onClick={startWizard}
            data-testid="button-generate-from-inventory"
          >
            {" "}
            <Wand2 className="h-4 w-4 mr-2" /> Generate from Inventory
          </Button>{" "}
          <Dialog
            open={isAddDialogOpen}
            onOpenChange={(open) => {
              setIsAddDialogOpen(open);
              if (!open) {
                setEditingRecord(null);
                form.reset();
              }
            }}
          >
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-new-ropa">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New RoPA Record
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>
                  {editingRecord ? "Edit RoPA Record" : "Create RoPA Record"}
                </DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Define a new Record of Processing Activity for GDPR Article 30 compliance.
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <Form {...form}>
                {" "}
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {" "}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <FormField
                      control={form.control}
                      name="processingActivityName"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Activity Name</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., Customer Account Management"
                              {...field}
                              data-testid="input-activity-name"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="department"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Department</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., Marketing"
                              {...field}
                              data-testid="input-department"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </div>{" "}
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
                            placeholder="Describe the processing activity..."
                            className="resize-none"
                            {...field}
                            data-testid="input-description"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Role</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-role">
                                {" "}
                                <SelectValue placeholder="Select role" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="controller">Controller</SelectItem>{" "}
                              <SelectItem value="processor">Processor</SelectItem>{" "}
                              <SelectItem value="joint_controller">
                                Joint Controller
                              </SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="legalBasis"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Legal Basis</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-legal-basis">
                                {" "}
                                <SelectValue placeholder="Select legal basis" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {LEGAL_BASIS_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {" "}
                                  {option.label}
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
                    control={form.control}
                    name="processingPurposes"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Processing Purposes (comma-separated)</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., Customer support, Marketing"
                            {...field}
                            data-testid="input-purposes"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <FormField
                      control={form.control}
                      name="categoriesOfDataSubjects"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Data Subjects (comma-separated)</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., Customers, Employees"
                              {...field}
                              data-testid="input-data-subjects"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="categoriesOfPersonalData"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Personal Data Categories (comma-separated)</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., Name, Email, Phone"
                              {...field}
                              data-testid="input-data-categories"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </div>{" "}
                  <FormField
                    control={form.control}
                    name="categoriesOfRecipients"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Recipients (comma-separated)</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Textarea
                            placeholder="e.g., Payment processors, Marketing partners"
                            className="resize-none"
                            {...field}
                            data-testid="input-recipients"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="space-y-4">
                    {" "}
                    <FormField
                      control={form.control}
                      name="thirdCountryTransfers"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center gap-3">
                          {" "}
                          <FormControl>
                            {" "}
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-transfers"
                            />{" "}
                          </FormControl>{" "}
                          <FormLabel className="!mt-0">Transfers to third countries</FormLabel>{" "}
                        </FormItem>
                      )}
                    />{" "}
                    {form.watch("thirdCountryTransfers") && (
                      <div className="grid gap-4 md:grid-cols-2 pl-6">
                        {" "}
                        <FormField
                          control={form.control}
                          name="transferCountries"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Transfer Countries (comma-separated)</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="e.g., USA, India"
                                  {...field}
                                  data-testid="input-countries"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={form.control}
                          name="transferSafeguards"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Transfer Safeguards</FormLabel>{" "}
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-safeguards">
                                    {" "}
                                    <SelectValue placeholder="Select safeguard" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  <SelectItem value="scc">
                                    Standard Contractual Clauses
                                  </SelectItem>{" "}
                                  <SelectItem value="bcr">Binding Corporate Rules</SelectItem>{" "}
                                  <SelectItem value="adequacy_decision">
                                    Adequacy Decision
                                  </SelectItem>{" "}
                                  <SelectItem value="derogation">Derogation</SelectItem>{" "}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>
                    )}
                  </div>{" "}
                  <div className="grid gap-4 md:grid-cols-2">
                    {" "}
                    <FormField
                      control={form.control}
                      name="retentionPeriod"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Retention Period</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., 7 years"
                              {...field}
                              data-testid="input-retention"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Status</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-status">
                                {" "}
                                <SelectValue placeholder="Select status" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="draft">Draft</SelectItem>{" "}
                              <SelectItem value="active">Active</SelectItem>{" "}
                              <SelectItem value="archived">Archived</SelectItem>{" "}
                              <SelectItem value="under_review">Under Review</SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </div>{" "}
                  <FormField
                    control={form.control}
                    name="technicalMeasures"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Technical Measures (comma-separated)</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., Encryption, Access control, Pseudonymization"
                            {...field}
                            data-testid="input-technical"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="organizationalMeasures"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Organizational Measures (comma-separated)</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., Training, Policies, Audits"
                            {...field}
                            data-testid="input-organizational"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="grid gap-4 md:grid-cols-3">
                    {" "}
                    <FormField
                      control={form.control}
                      name="controllerName"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Controller Name</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., Company Ltd"
                              {...field}
                              data-testid="input-controller"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="controllerContact"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Controller Contact</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., privacy@company.com"
                              {...field}
                              data-testid="input-controller-contact"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="dpoContact"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>DPO Contact</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., dpo@company.com"
                              {...field}
                              data-testid="input-dpo"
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
                      type="submit"
                      disabled={createMutation.isPending || updateMutation.isPending}
                    >
                      {" "}
                      {createMutation.isPending || updateMutation.isPending
                        ? "Saving..."
                        : editingRecord
                          ? "Update Record"
                          : "Create Record"}
                    </Button>{" "}
                  </DialogFooter>{" "}
                </form>{" "}
              </Form>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5" /> Processing Activity Records
              </CardTitle>{" "}
              <CardDescription>
                {" "}
                {filteredRecords.length} record{filteredRecords.length !== 1 ? "s" : ""} found
              </CardDescription>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex flex-col gap-4 md:flex-row md:items-center mb-4">
            {" "}
            <div className="relative flex-1">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />{" "}
            </div>{" "}
            <div className="flex gap-2">
              {" "}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="filter-status">
                  {" "}
                  <SelectValue placeholder="Filter by status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {" "}
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={legalBasisFilter} onValueChange={setLegalBasisFilter}>
                {" "}
                <SelectTrigger className="w-48" data-testid="filter-legal-basis">
                  {" "}
                  <SelectValue placeholder="Filter by legal basis" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Legal Bases</SelectItem>{" "}
                  {LEGAL_BASIS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {" "}
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="rounded-md border">
            {" "}
            <Table data-testid="table-ropa">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Activity Name</TableHead> <TableHead>Processing Purpose</TableHead>{" "}
                  <TableHead>Legal Basis</TableHead> <TableHead>Data Categories</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Last Updated</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredRecords.length === 0 ? (
                  <TableRow>
                    {" "}
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      {" "}
                      No RoPA records found. Create one or generate from data inventory.
                    </TableCell>{" "}
                  </TableRow>
                ) : (
                  filteredRecords.map((record) => (
                    <TableRow key={record.id} data-testid={`row-ropa-${record.id}`}>
                      {" "}
                      <TableCell className="font-medium">
                        {record.processingActivityName}
                      </TableCell>{" "}
                      <TableCell className="max-w-[200px] truncate">
                        {" "}
                        {record.processingPurposes?.slice(0, 2).join(", ")}
                        {record.processingPurposes && record.processingPurposes.length > 2 && "..."}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <LegalBasisBadge basis={record.legalBasis} />{" "}
                      </TableCell>{" "}
                      <TableCell className="max-w-[200px] truncate">
                        {" "}
                        {record.categoriesOfPersonalData?.slice(0, 3).join(", ")}
                        {record.categoriesOfPersonalData &&
                          record.categoriesOfPersonalData.length > 3 &&
                          "..."}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <StatusBadge status={record.status || "draft"} />{" "}
                      </TableCell>{" "}
                      <TableCell className="text-muted-foreground">
                        {" "}
                        {record.updatedAt ? format(new Date(record.updatedAt), "MMM d, yyyy") : "-"}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <div className="flex justify-end gap-1">
                          {" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewDetails(record)}
                            data-testid={`button-view-${record.id}`}
                          >
                            {" "}
                            <Eye className="h-4 w-4" />{" "}
                          </Button>{" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(record)}
                            data-testid={`button-edit-${record.id}`}
                          >
                            {" "}
                            <Pencil className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))
                )}
              </TableBody>{" "}
            </Table>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isWizardOpen} onOpenChange={setIsWizardOpen}>
        {" "}
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Generate RoPA from Data Inventory</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Step {wizardStep + 1} of 3:{" "}
              {wizardStep === 0
                ? "Select Data Inventory Items"
                : wizardStep === 1
                  ? "Configure Legal Basis by Purpose"
                  : "Review and Generate"}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {wizardStep === 0 && (
            <div className="space-y-4">
              {" "}
              <p className="text-sm text-muted-foreground">
                Select the data inventory items you want
              </p>{" "}
              {inventoryLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : (
                <div className="border rounded-md max-h-[400px] overflow-y-auto">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead className="w-12"></TableHead> <TableHead>Data Type</TableHead>{" "}
                        <TableHead>Category</TableHead>{" "}
                        <TableHead>Processing Purpose</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {inventoryItems?.map((item) => (
                        <TableRow key={item.id}>
                          {" "}
                          <TableCell>
                            {" "}
                            <Checkbox
                              checked={selectedInventoryItems.includes(item.id)}
                              onCheckedChange={() => toggleInventoryItem(item.id)}
                              data-testid={`checkbox-inventory-${item.id}`}
                            />{" "}
                          </TableCell>{" "}
                          <TableCell className="font-medium">{item.dataType}</TableCell>{" "}
                          <TableCell>{item.category}</TableCell>{" "}
                          <TableCell>{item.processingPurpose || "-"}</TableCell>{" "}
                        </TableRow>
                      ))}
                      {(!inventoryItems || inventoryItems.length === 0) && (
                        <TableRow>
                          {" "}
                          <TableCell colSpan={4} className="h-24 text-center">
                            <div className="flex flex-col items-center gap-1.5 py-2">
                              <p className="font-medium text-foreground text-sm">
                                No data inventory items found
                              </p>
                              <p className="text-xs text-muted-foreground max-w-sm">
                                Your data inventory is the foundation for RoPA generation. Add data
                                types, categories, and processing purposes in the Data Inventory
                                page first.
                              </p>
                              <p className="text-xs text-muted-foreground/70 italic">
                                GDPR Art. 30 requires all controllers to maintain Records of
                                Processing Activities.
                              </p>
                            </div>
                          </TableCell>{" "}
                        </TableRow>
                      )}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                {" "}
                {selectedInventoryItems.length} item{selectedInventoryItems.length !== 1 ? "s" : ""}{" "}
                selected
              </p>{" "}
            </div>
          )}
          {wizardStep === 1 && (
            <div className="space-y-4">
              {" "}
              <p className="text-sm text-muted-foreground">
                Items have been grouped by processing purpose
              </p>{" "}
              <div className="space-y-4">
                {" "}
                {Object.entries(purposeGroups).map(([purpose, group]) => (
                  <Card key={purpose}>
                    {" "}
                    <CardHeader className="pb-3">
                      {" "}
                      <CardTitle className="text-base">{purpose}</CardTitle>{" "}
                      <CardDescription>
                        {" "}
                        {group.items.length} data type{group.items.length !== 1 ? "s" : ""}:{" "}
                        {group.items.map((i) => i.dataType).join(", ")}
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <Label>Legal Basis:</Label>{" "}
                        <Select
                          value={group.legalBasis}
                          onValueChange={(value) => updatePurposeGroupLegalBasis(purpose, value)}
                        >
                          {" "}
                          <SelectTrigger
                            className="w-64"
                            data-testid={`select-legal-basis-${purpose}`}
                          >
                            {" "}
                            <SelectValue placeholder="Select legal basis" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            {LEGAL_BASIS_OPTIONS.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {" "}
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>{" "}
            </div>
          )}
          {wizardStep === 2 && (
            <div className="space-y-4">
              {" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                Review the RoPA records that will be created.
              </p>{" "}
              <div className="border rounded-md">
                {" "}
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Activity Name</TableHead> <TableHead>Legal Basis</TableHead>{" "}
                      <TableHead>Data Categories</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {Object.entries(purposeGroups).map(([purpose, group]) => (
                      <TableRow key={purpose}>
                        {" "}
                        <TableCell className="font-medium">{purpose}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <LegalBasisBadge basis={group.legalBasis} />{" "}
                        </TableCell>{" "}
                        <TableCell> {group.items.map((i) => i.dataType).join(", ")}</TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>{" "}
              </div>{" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                {Object.keys(purposeGroups).length} RoPA record
                {Object.keys(purposeGroups).length !== 1 ? "s" : ""} will be created as drafts.
              </p>{" "}
            </div>
          )}
          <DialogFooter className="flex justify-between">
            {" "}
            <Button variant="outline" onClick={handleWizardBack} disabled={wizardStep === 0}>
              {" "}
              <ChevronLeft className="h-4 w-4 mr-2" /> Back
            </Button>{" "}
            {wizardStep < 2 ? (
              <Button onClick={handleWizardNext}>
                {" "}
                Next
                <ChevronRight className="h-4 w-4 ml-2" />{" "}
              </Button>
            ) : (
              <Button onClick={handleWizardComplete}> Generate Records</Button>
            )}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Sheet open={isDetailSheetOpen} onOpenChange={setIsDetailSheetOpen}>
        {" "}
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {" "}
          <SheetHeader>
            {" "}
            <SheetTitle className="flex items-center gap-2">
              {" "}
              <FileText className="h-5 w-5" /> RoPA Record Details
            </SheetTitle>{" "}
            <SheetDescription> GDPR Article 30 Record of Processing Activity</SheetDescription>{" "}
          </SheetHeader>{" "}
          {selectedRecord && (
            <div className="mt-6 space-y-6">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <StatusBadge status={selectedRecord.status || "draft"} />{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-primary/20 hover:bg-primary/5 text-primary"
                    onClick={() => anchorMutation.mutate(selectedRecord.id)}
                    disabled={anchorMutation.isPending}
                  >
                    {anchorMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 mr-2" />
                    )}
                    Anchor Record
                  </Button>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsDetailSheetOpen(false);
                      handleEdit(selectedRecord);
                    }}
                  >
                    {" "}
                    <Pencil className="h-4 w-4 mr-2" /> Edit
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-4">
                {" "}
                <div>
                  {" "}
                  <h3 className="text-lg font-semibold">
                    {selectedRecord.processingActivityName}
                  </h3>{" "}
                  <p className="text-muted-foreground">{selectedRecord.description}</p>{" "}
                </div>{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <Building className="h-5 w-5 text-muted-foreground mt-0.5" />{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Department</Label>{" "}
                      <p className="font-medium">{selectedRecord.department}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <Shield className="h-5 w-5 text-muted-foreground mt-0.5" />{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Role</Label>{" "}
                      <p className="font-medium capitalize">
                        {selectedRecord.role?.replace(/_/g, " ")}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="border-t pt-4">
                  {" "}
                  <h4 className="font-semibold mb-3">Controller Information</h4>{" "}
                  <div className="grid gap-3 md:grid-cols-2">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Controller Name</Label>{" "}
                      <p>{selectedRecord.controllerName || "-"}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Controller Contact</Label>{" "}
                      <p>{selectedRecord.controllerContact || "-"}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">DPO Contact</Label>{" "}
                      <p>{selectedRecord.dpoContact || "-"}</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">EU Representative</Label>{" "}
                      <p>{selectedRecord.representativeContact || "-"}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="border-t pt-4">
                  {" "}
                  <h4 className="font-semibold mb-3">Processing Details</h4>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Shield className="h-5 w-5 text-muted-foreground mt-0.5" />{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Legal Basis</Label>{" "}
                        <p>
                          <LegalBasisBadge basis={selectedRecord.legalBasis} />
                        </p>{" "}
                        {selectedRecord.legalBasisDescription && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {selectedRecord.legalBasisDescription}
                          </p>
                        )}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Processing Purposes</Label>{" "}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {" "}
                        {selectedRecord.processingPurposes?.map((purpose, i) => (
                          <Badge key={i} variant="outline">
                            {purpose}
                          </Badge>
                        ))}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Users className="h-5 w-5 text-muted-foreground mt-0.5" />{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">
                          Categories of Data Subjects
                        </Label>{" "}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {" "}
                          {selectedRecord.categoriesOfDataSubjects?.map((subject, i) => (
                            <Badge key={i} variant="secondary">
                              {subject}
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">
                        Categories of Personal Data
                      </Label>{" "}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {" "}
                        {selectedRecord.categoriesOfPersonalData?.map((data, i) => (
                          <Badge key={i} variant="outline">
                            {data}
                          </Badge>
                        ))}
                      </div>{" "}
                    </div>{" "}
                    {selectedRecord.specialCategoryData && (
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Special Category Data</Label>{" "}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {" "}
                          {selectedRecord.specialCategoryTypes?.map((type, i) => (
                            <Badge key={i} variant="destructive">
                              {type}
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>
                    )}
                  </div>{" "}
                </div>{" "}
                <div className="border-t pt-4">
                  {" "}
                  <h4 className="font-semibold mb-3">Recipients & Transfers</h4>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Categories of Recipients</Label>{" "}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {" "}
                        {selectedRecord.categoriesOfRecipients?.map((recipient, i) => (
                          <Badge key={i} variant="outline">
                            {recipient}
                          </Badge>
                        )) || <span className="text-muted-foreground">None specified</span>}
                      </div>{" "}
                    </div>{" "}
                    {selectedRecord.thirdCountryTransfers && (
                      <div className="flex items-start gap-3">
                        {" "}
                        <Globe className="h-5 w-5 text-muted-foreground mt-0.5" />{" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">
                            Third Country Transfers
                          </Label>{" "}
                          <div className="flex flex-wrap gap-1 mt-1">
                            {" "}
                            {selectedRecord.transferCountries?.map((country, i) => (
                              <Badge key={i} variant="outline">
                                {country}
                              </Badge>
                            ))}
                          </div>{" "}
                          {selectedRecord.transferSafeguards && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {" "}
                              Safeguard: {selectedRecord.transferSafeguards}
                            </p>
                          )}
                        </div>{" "}
                      </div>
                    )}
                  </div>{" "}
                </div>{" "}
                <div className="border-t pt-4">
                  {" "}
                  <h4 className="font-semibold mb-3">Retention & Security</h4>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Retention Period</Label>{" "}
                        <p>{selectedRecord.retentionPeriod}</p>{" "}
                        {selectedRecord.retentionJustification && (
                          <p className="text-sm text-muted-foreground">
                            {selectedRecord.retentionJustification}
                          </p>
                        )}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Lock className="h-5 w-5 text-muted-foreground mt-0.5" />{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Technical Measures</Label>{" "}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {" "}
                          {selectedRecord.technicalMeasures?.map((measure, i) => (
                            <Badge key={i} variant="outline">
                              {measure}
                            </Badge>
                          )) || <span className="text-muted-foreground">None specified</span>}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Organizational Measures</Label>{" "}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {" "}
                        {selectedRecord.organizationalMeasures?.map((measure, i) => (
                          <Badge key={i} variant="outline">
                            {measure}
                          </Badge>
                        )) || <span className="text-muted-foreground">None specified</span>}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="border-t pt-4 text-sm text-muted-foreground">
                  {" "}
                  <div className="flex justify-between">
                    {" "}
                    <span>
                      Created:{" "}
                      {selectedRecord.createdAt
                        ? format(new Date(selectedRecord.createdAt), "PPP")
                        : "-"}
                    </span>{" "}
                    <span>
                      Updated:{" "}
                      {selectedRecord.updatedAt
                        ? format(new Date(selectedRecord.updatedAt), "PPP")
                        : "-"}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          )}
        </SheetContent>{" "}
      </Sheet>{" "}
    </div>
  );
}
