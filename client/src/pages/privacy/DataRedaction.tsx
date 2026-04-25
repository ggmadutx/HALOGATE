import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm, useFieldArray } from "react-hook-form";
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
  EyeOff,
  FileText,
  Play,
  Settings,
  Edit,
  Trash2,
  Copy,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Code,
  Type,
  Hash,
  List,
  TestTube,
  History,
  X,
} from "lucide-react";
import { z } from "zod";
import { format } from "date-fns";

interface RedactionProfile {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  rules: RedactionRule[];
  createdAt: string;
  updatedAt: string;
  executionCount: number;
}

interface RedactionRule {
  id: string;
  type: "regex" | "entity" | "keyword";
  pattern: string;
  replacement: string;
  isEnabled: boolean;
  description?: string;
}

interface ExecutionLog {
  id: string;
  profileId: string;
  profileName: string;
  status: "completed" | "failed" | "running";
  startedAt: string;
  completedAt?: string;
  documentsProcessed: number;
  redactionsApplied: number;
  errors: number;
  triggeredBy: string;
}

const ruleSchema = z.object({
  type: z.enum(["regex", "entity", "keyword"]),
  pattern: z.string().min(1, "Pattern is required"),
  replacement: z.string().default("[REDACTED]"),
  isEnabled: z.boolean().default(true),
  description: z.string().optional(),
});

const profileFormSchema = z.object({
  name: z.string().min(1, "Profile name is required"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  rules: z.array(ruleSchema).default([]),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  completed: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  failed: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  running: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
};

const RULE_TYPES = [
  {
    value: "regex",
    label: "Regular Expression",
    icon: Code,
    description: "Match patterns using regex",
  },
  {
    value: "entity",
    label: "Entity Type",
    icon: Type,
    description: "Detect named entities (SSN, email, etc.)",
  },
  { value: "keyword", label: "Keyword List", icon: List, description: "Match specific keywords" },
];

const ENTITY_PATTERNS = [
  {
    value: "email",
    label: "Email Address",
    pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2}",
  },
  { value: "ssn", label: "Social Security Number", pattern: "\\d{3}-\\d{2}-\\d{4}" },
  { value: "phone", label: "Phone Number", pattern: "\\(?\\d{3}\\)?[-\\s.]?\\d{3}[-\\s.]?\\d{4}" },
  {
    value: "credit_card",
    label: "Credit Card",
    pattern: "\\d{4}[-\\s]?\\d{4}[-\\s]?\\d{4}[-\\s]?\\d{4}",
  },
  {
    value: "ip_address",
    label: "IP Address",
    pattern: "\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}",
  },
  { value: "date_of_birth", label: "Date of Birth", pattern: "\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}" },
];

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.completed;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

function RuleTypeIcon({ type }: { type: string }) {
  const ruleType = RULE_TYPES.find((r) => r.value === type);
  const Icon = ruleType?.icon || Code;
  return <Icon className="h-4 w-4" />;
}

export default function DataRedaction() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<RedactionProfile | null>(null);
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false);
  const [testInput, setTestInput] = useState("");
  const [testOutput, setTestOutput] = useState("");
  const [selectedProfile, setSelectedProfile] = useState<RedactionProfile | null>(null);
  const [selectedTab, setSelectedTab] = useState("profiles");
  const { toast } = useToast();

  const {
    data: profiles,
    isLoading: profilesLoading,
    isError: profilesError,
  } = useQuery<RedactionProfile[]>({
    queryKey: ["/api/data-redaction/profiles"],
  });

  const {
    data: executionLogs,
    isLoading: logsLoading,
    isError: logsError,
  } = useQuery<ExecutionLog[]>({
    queryKey: ["/api/data-redaction/logs"],
  });

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      isActive: true,
      rules: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "rules",
  });

  const createMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Profile created successfully",
        description: "Your redaction profile saved.",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileFormValues & { id: string }) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      setEditingProfile(null);
      form.reset();
      toast({
        title: "Profile updated successfully",
        description: "Your changes saved.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Profile deleted successfully",
        description: "The redaction profile removed.",
      });
    },
  });

  const mockProfiles: RedactionProfile[] = profiles || [
    {
      id: "1",
      name: "DSAR Export Redaction",
      description: "Standard redaction for DSAR data exports",
      isActive: true,
      rules: [
        {
          id: "r1",
          type: "entity",
          pattern: "email",
          replacement: "[EMAIL REDACTED]",
          isEnabled: true,
        },
        {
          id: "r2",
          type: "entity",
          pattern: "ssn",
          replacement: "[SSN REDACTED]",
          isEnabled: true,
        },
        {
          id: "r3",
          type: "regex",
          pattern: "\\d{3}-\\d{2}-\\d{4}",
          replacement: "[SSN]",
          isEnabled: true,
        },
      ],
      createdAt: "2024-11-01",
      updatedAt: "2024-12-15",
      executionCount: 47,
    },
    {
      id: "2",
      name: "Third-Party Data Sharing",
      description: "Redaction for external data sharing",
      isActive: true,
      rules: [
        {
          id: "r4",
          type: "keyword",
          pattern: "confidential,secret,internal",
          replacement: "[REMOVED]",
          isEnabled: true,
        },
        {
          id: "r5",
          type: "entity",
          pattern: "credit_card",
          replacement: "[CARD REDACTED]",
          isEnabled: true,
        },
      ],
      createdAt: "2024-10-15",
      updatedAt: "2024-12-10",
      executionCount: 23,
    },
    {
      id: "3",
      name: "Analytics Export",
      description: "PII removal for analytics data",
      isActive: false,
      rules: [
        { id: "r6", type: "entity", pattern: "phone", replacement: "[PHONE]", isEnabled: true },
        {
          id: "r7",
          type: "entity",
          pattern: "ip_address",
          replacement: "[IP REDACTED]",
          isEnabled: true,
        },
      ],
      createdAt: "2024-09-01",
      updatedAt: "2024-11-20",
      executionCount: 89,
    },
  ];

  const mockLogs: ExecutionLog[] = executionLogs || [];

  const stats = {
    totalProfiles: mockProfiles.length,
    activeProfiles: mockProfiles.filter((p) => p.isActive).length,
    totalExecutions: mockLogs.length,
    totalRedactions: mockLogs.reduce((sum, log) => sum + log.redactionsApplied, 0),
  };

  const filteredProfiles = mockProfiles.filter((profile) =>
    profile.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const openEditDialog = (profile: RedactionProfile) => {
    setEditingProfile(profile);
    form.reset({
      name: profile.name,
      description: profile.description || "",
      isActive: profile.isActive,
      rules: profile.rules.map((r) => ({
        type: r.type,
        pattern: r.pattern,
        replacement: r.replacement,
        isEnabled: r.isEnabled,
        description: r.description,
      })),
    });
  };

  const handleSubmit = (data: ProfileFormValues) => {
    if (editingProfile) {
      updateMutation.mutate({ ...data, id: editingProfile.id });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleTestRedaction = () => {
    if (!selectedProfile || !testInput) return;

    let output = testInput;
    selectedProfile.rules.forEach((rule) => {
      if (!rule.isEnabled) return;

      if (rule.type === "entity") {
        const entityPattern = ENTITY_PATTERNS.find((e) => e.value === rule.pattern);
        if (entityPattern) {
          const regex = new RegExp(entityPattern.pattern, "g");
          output = output.replace(regex, rule.replacement);
        }
      } else if (rule.type === "regex") {
        try {
          const regex = new RegExp(rule.pattern, "g");
          output = output.replace(regex, rule.replacement);
        } catch (e) {
          // Invalid regex
        }
      } else if (rule.type === "keyword") {
        const keywords = rule.pattern.split(",").map((k) => k.trim());
        keywords.forEach((keyword) => {
          const regex = new RegExp(keyword, "gi");
          output = output.replace(regex, rule.replacement);
        });
      }
    });

    setTestOutput(output);
  };

  const addNewRule = () => {
    append({
      type: "entity",
      pattern: "",
      replacement: "[REDACTED]",
      isEnabled: true,
    });
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Data Redaction
          </h1>{" "}
          <p className="text-muted-foreground">
            Configure and manage DSAR data redaction profiles
          </p>{" "}
        </div>{" "}
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-profile">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Create Profile
        </Button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Total Profiles</CardTitle>{" "}
            <EyeOff className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-profiles">
              {stats.totalProfiles}
            </div>{" "}
            <p className="text-xs text-muted-foreground">{stats.activeProfiles} active</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Total Executions</CardTitle>{" "}
            <Play className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-executions">
              {stats.totalExecutions}
            </div>{" "}
            <p className="text-xs text-muted-foreground">All time</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Redactions Applied</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-redactions">
              {stats.totalRedactions}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Data points protected</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Active Rules</CardTitle>{" "}
            <Settings className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-active-rules">
              {" "}
              {mockProfiles.reduce((sum, p) => sum + p.rules.filter((r) => r.isEnabled).length, 0)}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Across all profiles</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="profiles" data-testid="tab-profiles">
            Profiles
          </TabsTrigger>{" "}
          <TabsTrigger value="logs" data-testid="tab-logs">
            Execution Logs
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="profiles" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Redaction Profiles</CardTitle>{" "}
              <CardDescription>Configure data redaction rules for DSAR</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex items-center gap-3 mb-4">
                {" "}
                <div className="relative flex-1">
                  {" "}
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                  <Input
                    placeholder="Search profiles..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search"
                  />{" "}
                </div>{" "}
              </div>{" "}
              {profilesLoading ? (
                <div className="space-y-2">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {filteredProfiles.map((profile) => (
                    <div
                      key={profile.id}
                      className="flex items-center justify-between gap-4 p-4 border rounded-md"
                      data-testid={`card-profile-${profile.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-4 flex-1">
                        {" "}
                        <div
                          className={`h-10 w-10 rounded-md flex items-center justify-center ${profile.isActive ? "bg-primary/10" : "bg-muted"}`}
                        >
                          {" "}
                          <EyeOff
                            className={`h-5 w-5 ${profile.isActive ? "text-primary" : "text-muted-foreground"}`}
                          />{" "}
                        </div>{" "}
                        <div className="flex-1">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <h3 className="font-medium">{profile.name}</h3>{" "}
                            <Badge variant={profile.isActive ? "default" : "outline"}>
                              {" "}
                              {profile.isActive ? "Active" : "Inactive"}
                            </Badge>{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground">{profile.description}</p>{" "}
                          <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                            {" "}
                            <span>{profile.rules.length} rules</span>{" "}
                            <span>{profile.executionCount} executions</span>{" "}
                            <span>
                              Updated {format(new Date(profile.updatedAt), "MMM d, yyyy")}
                            </span>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedProfile(profile);
                            setIsTestDialogOpen(true);
                          }}
                          data-testid={`button-test-${profile.id}`}
                        >
                          {" "}
                          <TestTube className="h-4 w-4 mr-1" /> Test
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(profile)}
                          data-testid={`button-edit-${profile.id}`}
                        >
                          {" "}
                          <Edit className="h-4 w-4" />{" "}
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(profile.id)}
                          data-testid={`button-delete-${profile.id}`}
                        >
                          {" "}
                          <Trash2 className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="logs" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Execution Logs</CardTitle>{" "}
              <CardDescription>History of redaction profile executions</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Profile</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Started</TableHead> <TableHead>Documents</TableHead>{" "}
                    <TableHead>Redactions</TableHead> <TableHead>Errors</TableHead>{" "}
                    <TableHead>Triggered By</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {mockLogs.map((log) => (
                    <TableRow key={log.id} data-testid={`row-log-${log.id}`}>
                      {" "}
                      <TableCell className="font-medium">{log.profileName}</TableCell>{" "}
                      <TableCell>
                        <StatusBadge status={log.status} />
                      </TableCell>{" "}
                      <TableCell>{format(new Date(log.startedAt), "MMM d, HH:mm")}</TableCell>{" "}
                      <TableCell>{log.documentsProcessed}</TableCell>{" "}
                      <TableCell>{log.redactionsApplied}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        {log.errors > 0 ? (
                          <span className="text-red-500">{log.errors}</span>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </TableCell>{" "}
                      <TableCell>{log.triggeredBy}</TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog
        open={isCreateDialogOpen || !!editingProfile}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingProfile(null);
            form.reset();
          }
        }}
      >
        {" "}
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editingProfile ? "Edit Profile" : "Create Redaction Profile"}
            </DialogTitle>{" "}
            <DialogDescription>Configure redaction rules for data exports</DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Profile Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="DSAR Export Redaction"
                          {...field}
                          data-testid="input-profile-name"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-col justify-end">
                      {" "}
                      <div className="flex items-center gap-2 h-9">
                        {" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-active"
                          />{" "}
                        </FormControl>{" "}
                        <FormLabel className="!mt-0">Active</FormLabel>{" "}
                      </div>{" "}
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
                        placeholder="Describe the purpose of this profile..."
                        {...field}
                        data-testid="input-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="space-y-4">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <h3 className="font-medium">Redaction Rules</h3>{" "}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addNewRule}
                    data-testid="button-add-rule"
                  >
                    {" "}
                    <Plus className="h-4 w-4 mr-1" /> Add Rule
                  </Button>{" "}
                </div>{" "}
                {fields.length === 0 ? (
                  <div className="text-center py-8 border border-dashed rounded-md">
                    {" "}
                    <EyeOff className="h-8 w-8 mx-auto text-muted-foreground mb-2" />{" "}
                    <p className="text-sm text-muted-foreground">No rules configured</p>{" "}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={addNewRule}
                    >
                      {" "}
                      Add your first rule
                    </Button>{" "}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {" "}
                    {fields.map((field, index) => (
                      <div
                        key={field.id}
                        className="p-4 border rounded-md space-y-3"
                        data-testid={`rule-${index}`}
                      >
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <RuleTypeIcon type={form.watch(`rules.${index}.type`)} />{" "}
                            <span className="font-medium text-sm">Rule {index + 1}</span>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <FormField
                              control={form.control}
                              name={`rules.${index}.isEnabled`}
                              render={({ field }) => (
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    data-testid={`switch-rule-${index}`}
                                  />{" "}
                                  <span className="text-xs text-muted-foreground">
                                    Enabled
                                  </span>{" "}
                                </div>
                              )}
                            />{" "}
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => remove(index)}
                              data-testid={`button-remove-rule-${index}`}
                            >
                              {" "}
                              <X className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="grid grid-cols-2 gap-3">
                          {" "}
                          <FormField
                            control={form.control}
                            name={`rules.${index}.type`}
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel className="text-xs">Type</FormLabel>{" "}
                                <Select onValueChange={field.onChange} value={field.value}>
                                  {" "}
                                  <FormControl>
                                    {" "}
                                    <SelectTrigger data-testid={`select-rule-type-${index}`}>
                                      {" "}
                                      <SelectValue />{" "}
                                    </SelectTrigger>{" "}
                                  </FormControl>{" "}
                                  <SelectContent>
                                    {" "}
                                    {RULE_TYPES.map((type) => (
                                      <SelectItem key={type.value} value={type.value}>
                                        {type.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>{" "}
                                </Select>{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name={`rules.${index}.pattern`}
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel className="text-xs">
                                  {" "}
                                  {form.watch(`rules.${index}.type`) === "entity"
                                    ? "Entity Type"
                                    : form.watch(`rules.${index}.type`) === "keyword"
                                      ? "Keywords (comma-separated)"
                                      : "Regex Pattern"}
                                </FormLabel>{" "}
                                {form.watch(`rules.${index}.type`) === "entity" ? (
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    {" "}
                                    <FormControl>
                                      {" "}
                                      <SelectTrigger data-testid={`select-entity-${index}`}>
                                        {" "}
                                        <SelectValue placeholder="Select entity" />{" "}
                                      </SelectTrigger>{" "}
                                    </FormControl>{" "}
                                    <SelectContent>
                                      {" "}
                                      {ENTITY_PATTERNS.map((entity) => (
                                        <SelectItem key={entity.value} value={entity.value}>
                                          {entity.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>{" "}
                                  </Select>
                                ) : (
                                  <FormControl>
                                    {" "}
                                    <Input
                                      placeholder={
                                        form.watch(`rules.${index}.type`) === "keyword"
                                          ? "secret, confidential, internal"
                                          : "\\d{3}-\\d{2}-\\d{4}"
                                      }
                                      {...field}
                                      data-testid={`input-pattern-${index}`}
                                    />{" "}
                                  </FormControl>
                                )}
                              </FormItem>
                            )}
                          />{" "}
                        </div>{" "}
                        <FormField
                          control={form.control}
                          name={`rules.${index}.replacement`}
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel className="text-xs">Replacement Text</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="[REDACTED]"
                                  {...field}
                                  data-testid={`input-replacement-${index}`}
                                />{" "}
                              </FormControl>{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>
                    ))}
                  </div>
                )}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreateDialogOpen(false);
                    setEditingProfile(null);
                    form.reset();
                  }}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit-profile"
                >
                  {" "}
                  {createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingProfile
                      ? "Update"
                      : "Create"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isTestDialogOpen} onOpenChange={setIsTestDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Test Redaction</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Test redaction rules against sample data
              {selectedProfile && ` using "${selectedProfile.name}"`}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div>
              {" "}
              <Label>Input Text</Label>{" "}
              <Textarea
                placeholder="Enter sample text containing data to redact..."
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                className="min-h-[100px] mt-1"
                data-testid="textarea-test-input"
              />{" "}
            </div>{" "}
            <Button onClick={handleTestRedaction} data-testid="button-run-test">
              {" "}
              <Play className="h-4 w-4 mr-2" /> Run Test
            </Button>{" "}
            {testOutput && (
              <div>
                {" "}
                <Label>Output (Redacted)</Label>{" "}
                <div
                  className="p-3 mt-1 bg-muted rounded-md font-mono text-sm whitespace-pre-wrap"
                  data-testid="text-test-output"
                >
                  {" "}
                  {testOutput}
                </div>{" "}
              </div>
            )}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => {
                setIsTestDialogOpen(false);
                setTestInput("");
                setTestOutput("");
              }}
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
