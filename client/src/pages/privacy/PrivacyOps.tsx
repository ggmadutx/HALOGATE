import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Shield,
  Tag,
  AlertTriangle,
  CheckCircle,
  Server,
  Lock,
  Eye,
  Database,
  Plus,
  RefreshCw,
  Play,
  XCircle,
} from "lucide-react";
import { format } from "date-fns";
import type { DataLabel, PermissionAudit, PrivacyArchitecture } from "@shared/schema";
import { z } from "zod";
import {
  type DataClassification,
  type ArchitectureStatus,
  getDataClassificationBadgeVariant,
  getArchitectureBadgeVariant,
  getDataClassificationLabel,
  getArchitectureLabel,
} from "@shared/status-enums";

const classificationDescriptions: Record<string, string> = {
  public: "Level 1 - No restrictions",
  internal: "Level 2 - Basic access control",
  confidential: "Level 3 - PII, requires encryption",
  secret: "Level 4 - HSM-only storage",
};

const classificationConfig: Record<string, { label: string; description: string }> = {
  public: { label: "Public", description: "Level 1 - No restrictions" },
  internal: { label: "Internal", description: "Level 2 - Basic access control" },
  confidential: { label: "Confidential", description: "Level 3 - PII, requires encryption" },
  secret: { label: "Secret", description: "Level 4 - HSM-only storage" },
};

const architectureStatusConfig: Record<string, { label: string }> = {
  not_planned: { label: "Not Planned" },
  planned: { label: "Planned" },
  in_progress: { label: "In Progress" },
  deployed: { label: "Deployed" },
  verified: { label: "Verified" },
  decommissioned: { label: "Decommissioned" },
};

const componentTypeIcons: Record<string, typeof Shield> = {
  tee: Server,
  blind_indexing: Eye,
  air_gap: Database,
  hsm: Lock,
  enclave: Shield,
};

const dataLabelFormSchema = z.object({
  tableName: z.string().min(1, "Table name is required"),
  columnName: z.string().optional(),
  classification: z.enum(["public", "internal", "confidential", "secret"]),
  containsPii: z.boolean().optional(),
  containsBiometric: z.boolean().optional(),
  containsFinancial: z.boolean().optional(),
  retentionDays: z.number().optional(),
  encryptionRequired: z.boolean().optional(),
  encryptionAlgorithm: z.string().optional(),
  dataOwner: z.string().optional(),
  notes: z.string().optional(),
});

type DataLabelFormData = z.infer<typeof dataLabelFormSchema>;

export default function PrivacyOps() {
  const [isDataLabelDialogOpen, setIsDataLabelDialogOpen] = useState(false);
  const { toast } = useToast();

  const {
    data: dataLabels,
    isLoading: labelsLoading,
    isError: labelsError,
  } = useQuery<DataLabel[]>({
    queryKey: ["/api/data-labels"],
  });

  const {
    data: permissionAudits,
    isLoading: auditsLoading,
    isError: auditsError,
  } = useQuery<PermissionAudit[]>({
    queryKey: ["/api/permission-audits"],
  });

  const {
    data: architectureComponents,
    isLoading: archLoading,
    isError: archError,
  } = useQuery<PrivacyArchitecture[]>({
    queryKey: ["/api/privacy-architecture"],
  });

  const seedArchitectureMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/privacy-architecture/seed", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-architecture"] });
      toast({ title: "Architecture Seeded", description: "Default components initialized." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Components may already exist.",
        variant: "destructive",
      });
    },
  });

  const runAuditMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/permission-audits/run", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/permission-audits"] });
      toast({ title: "Audit Complete", description: "Permission audit has been run." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to run audit.", variant: "destructive" });
    },
  });

  const dataLabelForm = useForm<DataLabelFormData>({
    resolver: zodResolver(dataLabelFormSchema),
    defaultValues: {
      tableName: "",
      columnName: "",
      classification: "internal",
      containsPii: false,
      containsBiometric: false,
      containsFinancial: false,
      encryptionRequired: false,
      dataOwner: "",
      notes: "",
    },
  });

  const createDataLabelMutation = useMutation({
    mutationFn: async (data: DataLabelFormData) => {
      return apiRequest("POST", "/api/data-labels", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-labels"] });
      setIsDataLabelDialogOpen(false);
      dataLabelForm.reset();
      toast({ title: "Label Created", description: "Data classification label has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create label.", variant: "destructive" });
    },
  });

  const updateArchStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PATCH", `/api/privacy-architecture/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-architecture"] });
      toast({ title: "Status Updated", description: "Component status updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    },
  });

  const getClassificationCounts = () => {
    if (!dataLabels) return { public: 0, internal: 0, confidential: 0, secret: 0 };
    return {
      public: dataLabels.filter((l) => l.classification === "public").length,
      internal: dataLabels.filter((l) => l.classification === "internal").length,
      confidential: dataLabels.filter((l) => l.classification === "confidential").length,
      secret: dataLabels.filter((l) => l.classification === "secret").length,
    };
  };

  const classificationCounts = getClassificationCounts();
  const violations = permissionAudits?.filter((a) => a.isViolation) || [];
  const deployedComponents =
    architectureComponents?.filter((c) => c.status === "deployed" || c.status === "verified") || [];

  const isLoading = labelsLoading || auditsLoading || archLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Privacy Ops Center
          </h1>{" "}
          <p className="text-muted-foreground">Data classification, permission audits</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Data Labels</CardTitle>{" "}
            <Tag className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-labels-count">
              {dataLabels?.length || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Classified data assets</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Secret/Confidential</CardTitle>{" "}
            <Lock className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-sensitive-count">
              {" "}
              {classificationCounts.confidential + classificationCounts.secret}
            </div>{" "}
            <p className="text-xs text-muted-foreground">High-sensitivity assets</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Audit Violations</CardTitle>{" "}
            {violations.length > 0 ? (
              <AlertTriangle className="h-4 w-4 text-red-500" />
            ) : (
              <CheckCircle className="h-4 w-4 text-green-500" />
            )}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-violations-count">
              {violations.length}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              {violations.length === 0 ? "No violations detected" : "Require remediation"}
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Architecture Status</CardTitle>{" "}
            <Server className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-semibold" data-testid="text-deployed-count">
              {" "}
              {deployedComponents.length}/{architectureComponents?.length || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Components deployed</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="classification" className="w-full">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="classification" data-testid="tab-classification">
            Data Classification
          </TabsTrigger>{" "}
          <TabsTrigger value="audits" data-testid="tab-audits">
            Permission Audits
          </TabsTrigger>{" "}
          <TabsTrigger value="architecture" data-testid="tab-architecture">
            Privacy Architecture
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="classification" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle>Data Classification Labels</CardTitle>{" "}
                  <CardDescription>
                    4-tier classification system per Document 9.1
                  </CardDescription>{" "}
                </div>{" "}
                <Dialog open={isDataLabelDialogOpen} onOpenChange={setIsDataLabelDialogOpen}>
                  {" "}
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-label">
                      {" "}
                      <Plus className="h-4 w-4 mr-2" /> Add Label
                    </Button>
                  </DialogTrigger>{" "}
                  <DialogContent className="max-w-lg">
                    {" "}
                    <DialogHeader>
                      {" "}
                      <DialogTitle>Add Data Classification Label</DialogTitle>{" "}
                      <DialogDescription>
                        {" "}
                        Classify a database table or column with appropriate sensitivity level
                      </DialogDescription>{" "}
                    </DialogHeader>{" "}
                    <Form {...dataLabelForm}>
                      {" "}
                      <form
                        onSubmit={dataLabelForm.handleSubmit((data) =>
                          createDataLabelMutation.mutate(data),
                        )}
                        className="space-y-4"
                      >
                        {" "}
                        <FormField
                          control={dataLabelForm.control}
                          name="tableName"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Table Name</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  {...field}
                                  placeholder="e.g., users, transactions"
                                  data-testid="input-table-name"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={dataLabelForm.control}
                          name="columnName"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Column Name (optional)</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  {...field}
                                  placeholder="e.g., email, ssn"
                                  data-testid="input-column-name"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={dataLabelForm.control}
                          name="classification"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Classification Level</FormLabel>{" "}
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-classification">
                                    {" "}
                                    <SelectValue />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  {Object.entries(classificationConfig).map(([key, config]) => (
                                    <SelectItem key={key} value={key}>
                                      {" "}
                                      {config.label} - {config.description}
                                    </SelectItem>
                                  ))}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <div className="grid grid-cols-3 gap-4">
                          {" "}
                          <FormField
                            control={dataLabelForm.control}
                            name="containsPii"
                            render={({ field }) => (
                              <FormItem className="flex items-center gap-2 space-y-0">
                                {" "}
                                <FormControl>
                                  {" "}
                                  <input
                                    type="checkbox"
                                    checked={field.value}
                                    onChange={field.onChange}
                                    data-testid="checkbox-pii"
                                  />{" "}
                                </FormControl>{" "}
                                <FormLabel className="text-sm">Contains PII</FormLabel>{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={dataLabelForm.control}
                            name="containsBiometric"
                            render={({ field }) => (
                              <FormItem className="flex items-center gap-2 space-y-0">
                                {" "}
                                <FormControl>
                                  {" "}
                                  <input
                                    type="checkbox"
                                    checked={field.value}
                                    onChange={field.onChange}
                                    data-testid="checkbox-biometric"
                                  />{" "}
                                </FormControl>{" "}
                                <FormLabel className="text-sm">Biometric</FormLabel>{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={dataLabelForm.control}
                            name="encryptionRequired"
                            render={({ field }) => (
                              <FormItem className="flex items-center gap-2 space-y-0">
                                {" "}
                                <FormControl>
                                  {" "}
                                  <input
                                    type="checkbox"
                                    checked={field.value}
                                    onChange={field.onChange}
                                    data-testid="checkbox-encryption"
                                  />{" "}
                                </FormControl>{" "}
                                <FormLabel className="text-sm">Encryption Req.</FormLabel>{" "}
                              </FormItem>
                            )}
                          />{" "}
                        </div>{" "}
                        <FormField
                          control={dataLabelForm.control}
                          name="dataOwner"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Data Owner</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  {...field}
                                  placeholder="e.g., compliance_team"
                                  data-testid="input-data-owner"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={dataLabelForm.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Notes</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Textarea
                                  {...field}
                                  placeholder="Additional context..."
                                  data-testid="input-notes"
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
                            onClick={() => setIsDataLabelDialogOpen(false)}
                          >
                            {" "}
                            Cancel
                          </Button>{" "}
                          <Button
                            type="submit"
                            disabled={createDataLabelMutation.isPending}
                            data-testid="button-submit-label"
                          >
                            {" "}
                            {createDataLabelMutation.isPending && (
                              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                            )}
                            Create Label
                          </Button>{" "}
                        </div>{" "}
                      </form>{" "}
                    </Form>{" "}
                  </DialogContent>{" "}
                </Dialog>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {!dataLabels || dataLabels.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Tag className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No data labels defined yet.</p>{" "}
                  <p className="text-sm">Click "Add Label" to classify your data assets.</p>{" "}
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {dataLabels.map((label) => {
                    const classification =
                      (label.classification as DataClassification) || "internal";
                    const variant = getDataClassificationBadgeVariant(classification);
                    const classLabel = getDataClassificationLabel(classification);
                    return (
                      <div
                        key={label.id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4 border rounded-md"
                        data-testid={`row-label-${label.id}`}
                      >
                        {" "}
                        <div className="flex items-center gap-4">
                          {" "}
                          <Badge variant={variant}>{classLabel}</Badge>{" "}
                          <div>
                            {" "}
                            <div className="font-medium font-mono">
                              {" "}
                              {label.tableName}
                              {label.columnName && `.${label.columnName}`}
                            </div>{" "}
                            <div className="text-sm text-muted-foreground flex flex-wrap gap-2">
                              {" "}
                              {label.containsPii && (
                                <Badge variant="outline" className="text-xs">
                                  PII
                                </Badge>
                              )}
                              {label.containsBiometric && (
                                <Badge variant="outline" className="text-xs">
                                  Biometric
                                </Badge>
                              )}
                              {label.containsFinancial && (
                                <Badge variant="outline" className="text-xs">
                                  Financial
                                </Badge>
                              )}
                              {label.encryptionRequired && (
                                <Badge variant="outline" className="text-xs">
                                  Encrypted
                                </Badge>
                              )}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="text-sm text-muted-foreground">
                          {" "}
                          {label.dataOwner && <span>Owner: {label.dataOwner}</span>}
                        </div>{" "}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="audits" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle>Permission Audits</CardTitle>{" "}
                  <CardDescription>Identity-Activity separation checks</CardDescription>{" "}
                </div>{" "}
                <Button
                  onClick={() => runAuditMutation.mutate()}
                  disabled={runAuditMutation.isPending}
                  data-testid="button-run-audit"
                >
                  {" "}
                  {runAuditMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  Run Audit
                </Button>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {!permissionAudits || permissionAudits.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No permission audits have been run.</p>{" "}
                  <p className="text-sm">
                    Click "Run Audit" to check for PII access violations.
                  </p>{" "}
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {permissionAudits.map((audit) => (
                    <div
                      key={audit.id}
                      className={`flex flex-wrap items-center justify-between gap-4 p-4 border rounded-md ${
                        audit.isViolation ? "border-red-500/50 bg-red-50/50 dark:bg-red-900/10" : ""
                      }`}
                      data-testid={`row-audit-${audit.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        {audit.isViolation ? (
                          <XCircle className="h-5 w-5 text-red-500" />
                        ) : (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                        <div>
                          {" "}
                          <div className="font-medium">
                            {" "}
                            {audit.grantee} has {audit.privilege} on {audit.targetTable}
                          </div>{" "}
                          <div className="text-sm text-muted-foreground">
                            {" "}
                            Audit type: {audit.auditType}
                            {audit.isViolation && audit.violationReason && (
                              <span className="text-red-500 ml-2">{audit.violationReason}</span>
                            )}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="text-sm text-muted-foreground">
                        {" "}
                        {audit.createdAt && format(new Date(audit.createdAt), "MMM d, yyyy HH:mm")}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="architecture" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle>Strict Privacy Architecture</CardTitle>{" "}
                  <CardDescription>TEEs, blind indexing, air-gapped storage</CardDescription>{" "}
                </div>{" "}
                {(!architectureComponents || architectureComponents.length === 0) && (
                  <Button
                    onClick={() => seedArchitectureMutation.mutate()}
                    disabled={seedArchitectureMutation.isPending}
                    data-testid="button-seed-architecture"
                  >
                    {" "}
                    {seedArchitectureMutation.isPending && (
                      <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                    )}
                    <Plus className="h-4 w-4 mr-2" /> Initialize Components
                  </Button>
                )}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {!architectureComponents || architectureComponents.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Server className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p>No privacy architecture components defined.</p>{" "}
                  <p className="text-sm">
                    Click "Initialize Components" to set up the default architecture.
                  </p>{" "}
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {architectureComponents.map((component) => {
                    const status = (component.status as ArchitectureStatus) || "not_planned";
                    const statusVariant = getArchitectureBadgeVariant(status);
                    const statusLabel = getArchitectureLabel(status);
                    const IconComponent = componentTypeIcons[component.componentType] || Shield;
                    return (
                      <div
                        key={component.id}
                        className="p-4 border rounded-md"
                        data-testid={`row-component-${component.id}`}
                      >
                        {" "}
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          {" "}
                          <div className="flex items-start gap-4">
                            {" "}
                            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                              {" "}
                              <IconComponent className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="font-medium">{component.componentName}</div>{" "}
                              <div className="text-sm text-muted-foreground mt-1">
                                {" "}
                                {component.description}
                              </div>{" "}
                              <div className="flex flex-wrap gap-2 mt-2">
                                {" "}
                                {component.provider && (
                                  <Badge variant="outline" className="text-xs">
                                    {component.provider}
                                  </Badge>
                                )}
                                {component.riskLevel && (
                                  <Badge variant="secondary" className="text-xs">
                                    Risk: {component.riskLevel}
                                  </Badge>
                                )}
                                {(component.complianceFrameworks || []).map((fw) => (
                                  <Badge key={fw} variant="secondary" className="text-xs uppercase">
                                    {fw}
                                  </Badge>
                                ))}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Select
                            value={component.status || "not_planned"}
                            onValueChange={(value) =>
                              updateArchStatusMutation.mutate({ id: component.id, status: value })
                            }
                          >
                            {" "}
                            <SelectTrigger
                              className="w-40"
                              data-testid={`select-arch-status-${component.id}`}
                            >
                              {" "}
                              <SelectValue />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              {Object.entries(architectureStatusConfig).map(([key, config]) => (
                                <SelectItem key={key} value={key}>
                                  {config.label}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>{" "}
                        </div>{" "}
                        <div className="mt-3">
                          {" "}
                          <div className="text-xs text-muted-foreground mb-1">
                            Data types protected:
                          </div>{" "}
                          <div className="flex flex-wrap gap-1">
                            {" "}
                            {(component.dataTypesProtected || []).map((dt) => (
                              <Badge key={dt} variant="outline" className="text-xs">
                                {dt}
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
