import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
  Eye,
  Edit,
  Trash2,
  Scale,
  FileCheck,
  Users,
  Heart,
  Building2,
  Handshake,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  ExternalLink,
  Calendar,
} from "lucide-react";
import type { LegalBasisJustification, InsertLegalBasisJustification } from "@shared/schema";
import { insertLegalBasisJustificationSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { Link } from "wouter";

const legalBasisOptions = [
  {
    value: "consent",
    label: "Consent",
    article: "Art 6(1)(a)",
    icon: CheckCircle,
    description: "Data subject has given explicit consent",
  },
  {
    value: "contract",
    label: "Contract",
    article: "Art 6(1)(b)",
    icon: Handshake,
    description: "Necessary for contract performance",
  },
  {
    value: "legal_obligation",
    label: "Legal Obligation",
    article: "Art 6(1)(c)",
    icon: Scale,
    description: "Required by law",
  },
  {
    value: "vital_interests",
    label: "Vital Interests",
    article: "Art 6(1)(d)",
    icon: Heart,
    description: "Necessary to protect vital interests",
  },
  {
    value: "public_task",
    label: "Public Task",
    article: "Art 6(1)(e)",
    icon: Building2,
    description: "Performed in the public interest",
  },
  {
    value: "legitimate_interests",
    label: "Legitimate Interests",
    article: "Art 6(1)(f)",
    icon: Users,
    description: "Necessary for legitimate interests",
  },
];

const statusOptions = [
  { value: "draft", label: "Draft", color: "bg-muted text-muted-foreground" },
  {
    value: "pending_review",
    label: "Pending Review",
    color: "bg-yellow-500/10 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
  },
  {
    value: "approved",
    label: "Approved",
    color: "bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400",
  },
  {
    value: "rejected",
    label: "Rejected",
    color: "bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400",
  },
];

const LEGAL_BASIS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  consent: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
    border: "border-blue-500/30",
  },
  contract: {
    bg: "bg-purple-500/10 dark:bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
    border: "border-purple-500/30",
  },
  legal_obligation: {
    bg: "bg-amber-500/10 dark:bg-amber-500/20",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-500/30",
  },
  vital_interests: {
    bg: "bg-pink-500/10 dark:bg-pink-500/20",
    text: "text-pink-700 dark:text-pink-400",
    border: "border-pink-500/30",
  },
  public_task: {
    bg: "bg-teal-500/10 dark:bg-teal-500/20",
    text: "text-teal-700 dark:text-teal-400",
    border: "border-teal-500/30",
  },
  legitimate_interests: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
    border: "border-orange-500/30",
  },
};

function LegalBasisBadge({ basis }: { basis: string }) {
  const option = legalBasisOptions.find((o) => o.value === basis);
  const colors = LEGAL_BASIS_COLORS[basis] || LEGAL_BASIS_COLORS.consent;
  const Icon = option?.icon || Scale;

  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} ${colors.border} gap-1`}
      data-testid={`badge-legal-basis-${basis}`}
    >
      {" "}
      <Icon className="h-3 w-3" /> {option?.label || basis}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const option = statusOptions.find((o) => o.value === status);
  return (
    <Badge
      variant="outline"
      className={option?.color || "bg-muted text-muted-foreground"}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {option?.label || status}
    </Badge>
  );
}

const formSchema = insertLegalBasisJustificationSchema.extend({
  processingActivityName: z.string().min(1, "Processing activity name is required"),
  primaryLegalBasis: z.enum([
    "consent",
    "contract",
    "legal_obligation",
    "vital_interests",
    "public_task",
    "legitimate_interests",
  ]),
  justificationSummary: z.string().min(1, "Justification summary is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function LegalBasisJustificationPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingJustification, setEditingJustification] = useState<LegalBasisJustification | null>(
    null,
  );
  const [viewingJustification, setViewingJustification] = useState<LegalBasisJustification | null>(
    null,
  );
  const { toast } = useToast();

  const {
    data: justifications,
    isLoading,
    isError,
  } = useQuery<LegalBasisJustification[]>({
    queryKey: ["/api/enterprise/legal-basis-justifications"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      processingActivityName: "",
      primaryLegalBasis: "consent",
      secondaryLegalBasis: undefined,
      justificationSummary: "",
      necessityAnalysis: "",
      proportionalityAnalysis: "",
      constitutionalBasis: "",
      consentMechanism: "",
      consentWithdrawalProcess: "",
      contractReference: "",
      contractualNecessity: "",
      liaRequired: false,
      status: "draft",
    },
  });

  const watchedLegalBasis = form.watch("primaryLegalBasis");

  const createMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      return apiRequest("POST", "/api/enterprise/legal-basis-justifications", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/legal-basis-justifications"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Justification Created",
        description: "Legal basis justification created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create legal basis justification.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormValues> }) => {
      return apiRequest("PATCH", `/api/enterprise/legal-basis-justifications/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/legal-basis-justifications"] });
      setEditingJustification(null);
      form.reset();
      toast({
        title: "Justification Updated",
        description: "Legal basis justification updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update legal basis justification.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/enterprise/legal-basis-justifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/legal-basis-justifications"] });
      toast({
        title: "Justification Deleted",
        description: "Legal basis justification deleted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete legal basis justification.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    if (editingJustification) {
      updateMutation.mutate({ id: editingJustification.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (justification: LegalBasisJustification) => {
    setEditingJustification(justification);
    form.reset({
      processingActivityName: justification.processingActivityName,
      primaryLegalBasis: justification.primaryLegalBasis as any,
      secondaryLegalBasis: (justification.secondaryLegalBasis as any) || undefined,
      justificationSummary: justification.justificationSummary || "",
      necessityAnalysis: justification.necessityAnalysis || "",
      proportionalityAnalysis: justification.proportionalityAnalysis || "",
      constitutionalBasis: justification.constitutionalBasis || "",
      consentMechanism: justification.consentMechanism || "",
      consentWithdrawalProcess: justification.consentWithdrawalProcess || "",
      contractReference: justification.contractReference || "",
      contractualNecessity: justification.contractualNecessity || "",
      liaRequired: justification.liaRequired || false,
      status: justification.status || "draft",
    });
  };

  const handleCloseDialog = () => {
    setIsCreateDialogOpen(false);
    setEditingJustification(null);
    form.reset();
  };

  const filteredJustifications = justifications?.filter((j) => {
    const matchesSearch =
      j.processingActivityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.justificationSummary?.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === "all") return matchesSearch;
    return matchesSearch && j.primaryLegalBasis === activeTab;
  });

  const getLegalBasisIcon = (basis: string) => {
    const option = legalBasisOptions.find((o) => o.value === basis);
    return option?.icon || Scale;
  };

  const renderGuidedWorkflow = () => {
    const basis = watchedLegalBasis;

    return (
      <div className="space-y-4 pt-4 border-t">
        {" "}
        <h4 className="text-sm font-medium flex items-center gap-2">
          {" "}
          <AlertTriangle className="h-4 w-4 text-muted-foreground" /> Guidance for{" "}
          {legalBasisOptions.find((o) => o.value === basis)?.label}
        </h4>{" "}
        {basis === "consent" && (
          <div className="space-y-4 bg-muted/50 p-4 rounded-md">
            {" "}
            <p className="text-sm text-muted-foreground">
              Under Art 6(1)(a), you must demonstrate freely
            </p>{" "}
            <FormField
              control={form.control}
              name="consentMechanism"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Consent Mechanism</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Describe how consent is collected (e.g., checkbox,"
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-consent-mechanism"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>
                    {" "}
                    Explain the technical and procedural mechanisms for obtaining consent
                  </FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="consentWithdrawalProcess"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Withdrawal Process</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Describe how data subjects can withdraw their"
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-consent-withdrawal"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription> Consent must be as easy to withdraw as to give</FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        )}
        {basis === "contract" && (
          <div className="space-y-4 bg-muted/50 p-4 rounded-md">
            {" "}
            <p className="text-sm text-muted-foreground">
              Under Art 6(1)(b), processing must be necessary
            </p>{" "}
            <FormField
              control={form.control}
              name="contractReference"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Contract Reference</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Reference the specific contract or agreement..."
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-contract-reference"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription> Identify the contract and relevant clauses</FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="contractualNecessity"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Contractual Necessity Analysis</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Explain why this processing is necessary"
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-contractual-necessity"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>
                    {" "}
                    Processing must be objectively necessary, not just convenient
                  </FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        )}
        {basis === "legal_obligation" && (
          <div className="space-y-4 bg-muted/50 p-4 rounded-md">
            {" "}
            <p className="text-sm text-muted-foreground">
              Under Art 6(1)(c), you must identify the
            </p>{" "}
            <FormField
              control={form.control}
              name="constitutionalBasis"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Regulatory References</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Cite the specific laws, regulations, or directives"
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-regulatory-references"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>
                    {" "}
                    Include specific article or section numbers where applicable
                  </FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        )}
        {basis === "vital_interests" && (
          <div className="space-y-4 bg-muted/50 p-4 rounded-md">
            {" "}
            <p className="text-sm text-muted-foreground">
              Art 6(1)(d) applies only when processing is
            </p>{" "}
            <FormField
              control={form.control}
              name="necessityAnalysis"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Vital Interests Justification</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Explain how this processing protects vital interests"
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-vital-interests"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>
                    {" "}
                    Typically used in medical emergencies or disaster situations
                  </FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        )}
        {basis === "public_task" && (
          <div className="space-y-4 bg-muted/50 p-4 rounded-md">
            {" "}
            <p className="text-sm text-muted-foreground">
              Art 6(1)(e) applies to processing carried out
            </p>{" "}
            <FormField
              control={form.control}
              name="constitutionalBasis"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Public Interest Basis</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Identify the public interest or official authority"
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-public-interest"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>
                    {" "}
                    Must be laid down by law with a clear public interest justification
                  </FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        )}
        {basis === "legitimate_interests" && (
          <div className="space-y-4 bg-muted/50 p-4 rounded-md">
            {" "}
            <p className="text-sm text-muted-foreground">
              Art 6(1)(f) requires a Legitimate Interest
            </p>{" "}
            <FormField
              control={form.control}
              name="liaRequired"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3 space-y-0">
                  {" "}
                  <FormControl>
                    {" "}
                    <Switch
                      checked={field.value || false}
                      onCheckedChange={field.onChange}
                      data-testid="switch-lia-required"
                    />{" "}
                  </FormControl>{" "}
                  <div>
                    {" "}
                    <FormLabel>LIA Required</FormLabel>{" "}
                    <FormDescription>
                      {" "}
                      A Legitimate Interest Assessment is mandatory for this basis
                    </FormDescription>{" "}
                  </div>{" "}
                </FormItem>
              )}
            />{" "}
            {form.watch("liaRequired") && (
              <div className="flex items-center gap-2 p-3 bg-amber-500/10 dark:bg-amber-500/20 rounded-md border border-amber-500/30">
                {" "}
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />{" "}
                <span className="text-sm text-amber-700 dark:text-amber-400">
                  {" "}
                  You should complete a Legitimate Interest Assessment before relying on this basis.
                </span>{" "}
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="ml-auto gap-1"
                  data-testid="button-create-lia"
                >
                  <Link href="/pia-templates">
                    {" "}
                    <ExternalLink className="h-3 w-3" /> Create LIA
                  </Link>
                </Button>{" "}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderForm = () => (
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
              <FormItem className="md:col-span-2">
                {" "}
                <FormLabel>Processing Activity Name</FormLabel>{" "}
                <FormControl>
                  {" "}
                  <Input
                    placeholder="e.g., Customer Email Marketing"
                    {...field}
                    data-testid="input-processing-activity-name"
                  />{" "}
                </FormControl>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
          <FormField
            control={form.control}
            name="primaryLegalBasis"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Primary Legal Basis</FormLabel>{" "}
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  data-testid="select-primary-legal-basis"
                >
                  {" "}
                  <FormControl>
                    {" "}
                    <SelectTrigger data-testid="trigger-primary-legal-basis">
                      {" "}
                      <SelectValue placeholder="Select legal basis" />{" "}
                    </SelectTrigger>{" "}
                  </FormControl>{" "}
                  <SelectContent>
                    {" "}
                    {legalBasisOptions.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        data-testid={`option-legal-basis-${option.value}`}
                      >
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <option.icon className="h-4 w-4" /> <span>{option.label}</span>{" "}
                          <span className="text-muted-foreground text-xs">
                            ({option.article})
                          </span>{" "}
                        </div>{" "}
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
            name="secondaryLegalBasis"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Secondary Legal Basis (Optional)</FormLabel>{" "}
                <Select
                  onValueChange={field.onChange}
                  value={field.value || ""}
                  data-testid="select-secondary-legal-basis"
                >
                  {" "}
                  <FormControl>
                    {" "}
                    <SelectTrigger data-testid="trigger-secondary-legal-basis">
                      {" "}
                      <SelectValue placeholder="Select secondary basis" />{" "}
                    </SelectTrigger>{" "}
                  </FormControl>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="none">None</SelectItem>{" "}
                    {legalBasisOptions.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        data-testid={`option-secondary-${option.value}`}
                      >
                        {" "}
                        {option.label} ({option.article})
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
            name="status"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Status</FormLabel>{" "}
                <Select
                  onValueChange={field.onChange}
                  value={field.value || "draft"}
                  data-testid="select-status"
                >
                  {" "}
                  <FormControl>
                    {" "}
                    <SelectTrigger data-testid="trigger-status">
                      {" "}
                      <SelectValue placeholder="Select status" />{" "}
                    </SelectTrigger>{" "}
                  </FormControl>{" "}
                  <SelectContent>
                    {" "}
                    {statusOptions.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        data-testid={`option-status-${option.value}`}
                      >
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
          name="justificationSummary"
          render={({ field }) => (
            <FormItem>
              {" "}
              <FormLabel>Justification Summary</FormLabel>{" "}
              <FormControl>
                {" "}
                <Textarea
                  placeholder="Provide a clear summary of why this"
                  rows={4}
                  {...field}
                  data-testid="textarea-justification-summary"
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
            name="necessityAnalysis"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Necessity Analysis</FormLabel>{" "}
                <FormControl>
                  {" "}
                  <Textarea
                    placeholder="Why is this processing necessary?"
                    rows={3}
                    {...field}
                    value={field.value ?? ""}
                    data-testid="textarea-necessity-analysis"
                  />{" "}
                </FormControl>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
          <FormField
            control={form.control}
            name="proportionalityAnalysis"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Proportionality Analysis</FormLabel>{" "}
                <FormControl>
                  {" "}
                  <Textarea
                    placeholder="Why is this processing proportionate?"
                    rows={3}
                    {...field}
                    value={field.value ?? ""}
                    data-testid="textarea-proportionality-analysis"
                  />{" "}
                </FormControl>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
        </div>{" "}
        {renderGuidedWorkflow()}
        <div className="flex justify-end gap-2 pt-4">
          {" "}
          <Button
            type="button"
            variant="outline"
            onClick={handleCloseDialog}
            data-testid="button-cancel"
          >
            {" "}
            Cancel
          </Button>{" "}
          <Button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            data-testid="button-submit"
          >
            {" "}
            {createMutation.isPending || updateMutation.isPending
              ? "Saving..."
              : editingJustification
                ? "Update Justification"
                : "Create Justification"}
          </Button>{" "}
        </div>{" "}
      </form>{" "}
    </Form>
  );

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Legal Basis Justifications</h1>{" "}
          <p className="text-muted-foreground mt-1">
            Document and justify your legal basis for data
          </p>{" "}
        </div>{" "}
        <Dialog
          open={isCreateDialogOpen || !!editingJustification}
          onOpenChange={(open) => {
            if (!open) handleCloseDialog();
            else setIsCreateDialogOpen(true);
          }}
        >
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-create-justification">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Justification
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>
                {" "}
                {editingJustification
                  ? "Edit Legal Basis Justification"
                  : "Create Legal Basis Justification"}
              </DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Document why your processing activity is lawful under GDPR Article 6
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            {renderForm()}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {" "}
            <div>
              {" "}
              <CardTitle>Justifications</CardTitle>{" "}
              <CardDescription>Manage legal basis documentation</CardDescription>{" "}
            </div>{" "}
            <div className="relative w-full md:w-64">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search justifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {" "}
            <TabsList className="mb-4 flex-wrap" data-testid="tabs-legal-basis">
              {" "}
              <TabsTrigger value="all" data-testid="tab-all">
                {" "}
                All
              </TabsTrigger>{" "}
              {legalBasisOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <TabsTrigger
                    key={option.value}
                    value={option.value}
                    data-testid={`tab-${option.value}`}
                  >
                    {" "}
                    <Icon className="h-4 w-4 mr-1" /> {option.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>{" "}
            <TabsContent value={activeTab} className="mt-0">
              {" "}
              {isLoading ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : !filteredJustifications?.length ? (
                <div className="text-center py-12">
                  {" "}
                  <Scale className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />{" "}
                  <h3 className="text-lg font-medium">No justifications found</h3>{" "}
                  <p className="text-muted-foreground mt-1">
                    {" "}
                    {searchQuery
                      ? "Try adjusting your search criteria"
                      : "Create a new legal basis justification to get started."}
                  </p>{" "}
                </div>
              ) : (
                <div className="rounded-md border">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Processing Activity</TableHead>{" "}
                        <TableHead>Legal Basis</TableHead>{" "}
                        <TableHead className="hidden md:table-cell">Justification</TableHead>{" "}
                        <TableHead>Status</TableHead>{" "}
                        <TableHead className="hidden lg:table-cell">Next Review</TableHead>{" "}
                        <TableHead className="text-right">Actions</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {filteredJustifications.map((justification) => (
                        <TableRow
                          key={justification.id}
                          data-testid={`row-justification-${justification.id}`}
                        >
                          {" "}
                          <TableCell className="font-medium">
                            {" "}
                            {justification.processingActivityName}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <LegalBasisBadge basis={justification.primaryLegalBasis} />{" "}
                          </TableCell>{" "}
                          <TableCell className="hidden md:table-cell max-w-xs truncate">
                            {" "}
                            {justification.justificationSummary}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <StatusBadge status={justification.status || "draft"} />{" "}
                          </TableCell>{" "}
                          <TableCell className="hidden lg:table-cell">
                            {" "}
                            {justification.nextReviewDate ? (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                {" "}
                                <Calendar className="h-3 w-3" />{" "}
                                {format(new Date(justification.nextReviewDate), "MMM d, yyyy")}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-sm">Not set</span>
                            )}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <div className="flex items-center justify-end gap-1">
                              {" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setViewingJustification(justification)}
                                data-testid={`button-view-${justification.id}`}
                              >
                                {" "}
                                <Eye className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(justification)}
                                data-testid={`button-edit-${justification.id}`}
                              >
                                {" "}
                                <Edit className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (
                                    confirm("Are you sure you want to delete this justification?")
                                  ) {
                                    deleteMutation.mutate(justification.id);
                                  }
                                }}
                                data-testid={`button-delete-${justification.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </TabsContent>{" "}
          </Tabs>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Sheet
        open={!!viewingJustification}
        onOpenChange={(open) => !open && setViewingJustification(null)}
      >
        {" "}
        <SheetContent className="sm:max-w-xl overflow-y-auto">
          {" "}
          {viewingJustification && (
            <>
              {" "}
              <SheetHeader>
                {" "}
                <SheetTitle>{viewingJustification.processingActivityName}</SheetTitle>{" "}
                <SheetDescription> Legal basis justification details</SheetDescription>{" "}
              </SheetHeader>{" "}
              <div className="space-y-6 mt-6">
                {" "}
                <div className="flex flex-wrap gap-2">
                  {" "}
                  <LegalBasisBadge basis={viewingJustification.primaryLegalBasis} />{" "}
                  {viewingJustification.secondaryLegalBasis && (
                    <LegalBasisBadge basis={viewingJustification.secondaryLegalBasis} />
                  )}
                  <StatusBadge status={viewingJustification.status || "draft"} />{" "}
                </div>{" "}
                <Separator />{" "}
                <div className="space-y-4">
                  {" "}
                  <div>
                    {" "}
                    <Label className="text-sm text-muted-foreground">
                      Justification Summary
                    </Label>{" "}
                    <p className="mt-1">{viewingJustification.justificationSummary}</p>{" "}
                  </div>{" "}
                  {viewingJustification.necessityAnalysis && (
                    <div>
                      {" "}
                      <Label className="text-sm text-muted-foreground">
                        Necessity Analysis
                      </Label>{" "}
                      <p className="mt-1">{viewingJustification.necessityAnalysis}</p>{" "}
                    </div>
                  )}
                  {viewingJustification.proportionalityAnalysis && (
                    <div>
                      {" "}
                      <Label className="text-sm text-muted-foreground">
                        Proportionality Analysis
                      </Label>{" "}
                      <p className="mt-1">{viewingJustification.proportionalityAnalysis}</p>{" "}
                    </div>
                  )}
                  {viewingJustification.constitutionalBasis && (
                    <div>
                      {" "}
                      <Label className="text-sm text-muted-foreground">
                        Constitutional/Regulatory Basis
                      </Label>{" "}
                      <p className="mt-1">{viewingJustification.constitutionalBasis}</p>{" "}
                    </div>
                  )}
                  {viewingJustification.primaryLegalBasis === "consent" && (
                    <>
                      {" "}
                      {viewingJustification.consentMechanism && (
                        <div>
                          {" "}
                          <Label className="text-sm text-muted-foreground">
                            Consent Mechanism
                          </Label>{" "}
                          <p className="mt-1">{viewingJustification.consentMechanism}</p>{" "}
                        </div>
                      )}
                      {viewingJustification.consentWithdrawalProcess && (
                        <div>
                          {" "}
                          <Label className="text-sm text-muted-foreground">
                            Withdrawal Process
                          </Label>{" "}
                          <p className="mt-1">
                            {viewingJustification.consentWithdrawalProcess}
                          </p>{" "}
                        </div>
                      )}
                    </>
                  )}
                  {viewingJustification.primaryLegalBasis === "contract" && (
                    <>
                      {" "}
                      {viewingJustification.contractReference && (
                        <div>
                          {" "}
                          <Label className="text-sm text-muted-foreground">
                            Contract Reference
                          </Label>{" "}
                          <p className="mt-1">{viewingJustification.contractReference}</p>{" "}
                        </div>
                      )}
                      {viewingJustification.contractualNecessity && (
                        <div>
                          {" "}
                          <Label className="text-sm text-muted-foreground">
                            Contractual Necessity
                          </Label>{" "}
                          <p className="mt-1">{viewingJustification.contractualNecessity}</p>{" "}
                        </div>
                      )}
                    </>
                  )}
                  {viewingJustification.primaryLegalBasis === "legitimate_interests" &&
                    viewingJustification.liaRequired && (
                      <div className="p-3 bg-amber-500/10 dark:bg-amber-500/20 rounded-md border border-amber-500/30">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />{" "}
                          <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
                            {" "}
                            Legitimate Interest Assessment Required
                          </span>{" "}
                        </div>{" "}
                        {viewingJustification.liaId ? (
                          <p className="text-sm text-muted-foreground mt-1">
                            {" "}
                            LIA ID: {viewingJustification.liaId}
                          </p>
                        ) : (
                          <p className="text-sm text-muted-foreground mt-1">
                            {" "}
                            No LIA has been linked to this justification
                          </p>
                        )}
                      </div>
                    )}
                  <Separator />{" "}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Created</Label>{" "}
                      <p className="mt-1">
                        {" "}
                        {viewingJustification.createdAt
                          ? format(new Date(viewingJustification.createdAt), "PPP")
                          : "N/A"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Last Updated</Label>{" "}
                      <p className="mt-1">
                        {" "}
                        {viewingJustification.updatedAt
                          ? format(new Date(viewingJustification.updatedAt), "PPP")
                          : "N/A"}
                      </p>{" "}
                    </div>{" "}
                    {viewingJustification.nextReviewDate && (
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Next Review</Label>{" "}
                        <p className="mt-1">
                          {" "}
                          {format(new Date(viewingJustification.nextReviewDate), "PPP")}
                        </p>{" "}
                      </div>
                    )}
                    {viewingJustification.approvalDate && (
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Approval Date</Label>{" "}
                        <p className="mt-1">
                          {" "}
                          {format(new Date(viewingJustification.approvalDate), "PPP")}
                        </p>{" "}
                      </div>
                    )}
                  </div>{" "}
                </div>{" "}
                <div className="flex gap-2 pt-4">
                  {" "}
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setViewingJustification(null);
                      handleEdit(viewingJustification);
                    }}
                    data-testid="button-edit-from-view"
                  >
                    {" "}
                    <Edit className="h-4 w-4 mr-2" /> Edit
                  </Button>{" "}
                  <Button
                    variant="outline"
                    onClick={() => setViewingJustification(null)}
                    data-testid="button-close-view"
                  >
                    {" "}
                    Close
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </>
          )}
        </SheetContent>{" "}
      </Sheet>{" "}
    </div>
  );
}
