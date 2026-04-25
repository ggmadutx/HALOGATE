import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  FormDescription,
} from "@/components/ui/form";
import {
  Plus,
  FileText,
  Cookie,
  Palette,
  ClipboardList,
  Search,
  Pencil,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Shield,
} from "lucide-react";
import type {
  CmsConsentPolicy,
  CmsCookieCategory,
  CmsBannerConfiguration,
  CmsConsentRecord,
} from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const policyFormSchema = z.object({
  name: z.string().min(1, "Policy name is required"),
  description: z.string().optional(),
  version: z.string().min(1, "Version is required"),
  isActive: z.boolean().default(true),
  purposes: z.string().optional(),
});

type PolicyFormValues = z.infer<typeof policyFormSchema>;

const categoryFormSchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional(),
  isRequired: z.boolean().default(false),
  cookies: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

const bannerFormSchema = z.object({
  name: z.string().min(1, "Banner name is required"),
  position: z.string().default("bottom"),
  showPreferences: z.boolean().default(true),
  themeColors: z.object({
    background: z.string().default("#ffffff"),
    text: z.string().default("#333333"),
    buttonBackground: z.string().default("#2563eb"),
    buttonText: z.string().default("#ffffff"),
  }),
  contentTitle: z.string().default("Cookie Preferences"),
  contentDescription: z.string().default("We use cookies to enhance your experience."),
  contentAcceptButton: z.string().default("Accept All"),
  contentRejectButton: z.string().default("Reject All"),
  contentPreferencesButton: z.string().default("Preferences"),
});

type BannerFormValues = z.infer<typeof bannerFormSchema>;

function StatusBadge({ isActive }: { isActive: boolean }) {
  if (isActive) {
    return (
      <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 gap-1">
        {" "}
        <CheckCircle2 className="h-3 w-3" /> Active
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-muted text-muted-foreground gap-1">
      {" "}
      <XCircle className="h-3 w-3" /> Inactive
    </Badge>
  );
}

function ConsentStatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
    granted: {
      bg: "bg-green-500/10",
      text: "text-green-700 dark:text-green-400",
      icon: <CheckCircle2 className="h-3 w-3" />,
    },
    denied: {
      bg: "bg-red-500/10",
      text: "text-red-700 dark:text-red-400",
      icon: <XCircle className="h-3 w-3" />,
    },
    withdrawn: {
      bg: "bg-yellow-500/10",
      text: "text-yellow-700 dark:text-yellow-400",
      icon: <AlertCircle className="h-3 w-3" />,
    },
    expired: { bg: "bg-muted", text: "text-muted-foreground", icon: <Clock className="h-3 w-3" /> },
  };
  const c = config[status] || config.expired;
  return (
    <Badge variant="outline" className={`${c.bg} ${c.text} capitalize gap-1`}>
      {" "}
      {c.icon}
      {status}
    </Badge>
  );
}

export default function ConsentPlatform() {
  const [activeTab, setActiveTab] = useState("policies");
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="text-page-title">
            Consent Management Platform
          </h1>{" "}
          <p className="text-muted-foreground">
            Manage consent policies, cookie categories, banner
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        {" "}
        <TabsList data-testid="tabs-consent-platform">
          {" "}
          <TabsTrigger value="policies" data-testid="tab-policies">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Policies
          </TabsTrigger>{" "}
          <TabsTrigger value="categories" data-testid="tab-categories">
            {" "}
            <Cookie className="h-4 w-4 mr-2" /> Cookie Categories
          </TabsTrigger>{" "}
          <TabsTrigger value="banners" data-testid="tab-banners">
            {" "}
            <Palette className="h-4 w-4 mr-2" /> Banner Config
          </TabsTrigger>{" "}
          <TabsTrigger value="records" data-testid="tab-records">
            {" "}
            <ClipboardList className="h-4 w-4 mr-2" /> Consent Records
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="policies">
          {" "}
          <PoliciesTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="categories">
          {" "}
          <CategoriesTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="banners">
          {" "}
          <BannersTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="records">
          {" "}
          <RecordsTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

function PoliciesTab() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<CmsConsentPolicy | null>(null);
  const { toast } = useToast();

  const {
    data: policies,
    isLoading,
    isError,
  } = useQuery<CmsConsentPolicy[]>({
    queryKey: ["/api/consent/policies"],
  });

  const form = useForm<PolicyFormValues>({
    resolver: zodResolver(policyFormSchema),
    defaultValues: {
      name: "",
      version: "1.0",
      isActive: true,
      purposes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: PolicyFormValues) => {
      const purposes = data.purposes
        ? data.purposes
            .split("\n")
            .map((p) => p.trim())
            .filter(Boolean)
        : [];
      return apiRequest("POST", "/api/consent/policies", {
        name: data.name,
        description: data.description || "",
        version: data.version,
        isActive: data.isActive,
        purposes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent/policies"] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Policy Created", description: "Consent policy created successfully." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create consent policy.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PolicyFormValues }) => {
      const purposes = data.purposes
        ? data.purposes
            .split("\n")
            .map((p) => p.trim())
            .filter(Boolean)
        : [];
      return apiRequest("PATCH", `/api/consent/policies/${id}`, {
        name: data.name,
        description: data.description || "",
        version: data.version,
        isActive: data.isActive,
        purposes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent/policies"] });
      setIsDialogOpen(false);
      setEditingPolicy(null);
      form.reset();
      toast({ title: "Policy Updated", description: "Consent policy updated successfully." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update consent policy.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (policy: CmsConsentPolicy) => {
    setEditingPolicy(policy);
    const purposes = Array.isArray(policy.purposes) ? (policy.purposes as string[]).join("\n") : "";
    form.reset({
      name: policy.name,
      description: policy.description || "",
      version: policy.version || "1.0",
      isActive: policy.isActive ?? true,
      purposes,
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingPolicy(null);
    form.reset({
      name: "",
      version: "1.0",
      isActive: true,
      purposes: "",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: PolicyFormValues) => {
    if (editingPolicy) {
      updateMutation.mutate({ id: editingPolicy.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getPurposesCount = (policy: CmsConsentPolicy) => {
    return Array.isArray(policy.purposes) ? (policy.purposes as string[]).length : 0;
  };

  if (isLoading) {
    return (
      <Card>
        {" "}
        <CardContent className="p-6 space-y-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <CardTitle>Consent Policies</CardTitle>{" "}
          <CardDescription>Manage privacy consent policies</CardDescription>{" "}
        </div>{" "}
        <Button onClick={handleCreate} data-testid="button-create-policy">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Create Policy
        </Button>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {!policies || policies.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {" "}
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
            <p>No consent policies found</p>{" "}
            <p className="text-sm">Create your first policy to get started</p>{" "}
          </div>
        ) : (
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Name</TableHead> <TableHead>Version</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Purposes</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {policies.map((policy) => (
                <TableRow key={policy.id} data-testid={`row-policy-${policy.id}`}>
                  {" "}
                  <TableCell>
                    {" "}
                    <div>
                      {" "}
                      <p className="font-medium" data-testid={`text-policy-name-${policy.id}`}>
                        {policy.name}
                      </p>{" "}
                      {policy.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {policy.description}
                        </p>
                      )}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell data-testid={`text-policy-version-${policy.id}`}>
                    {policy.version || "1.0"}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <StatusBadge isActive={policy.isActive ?? true} />{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge variant="secondary" data-testid={`badge-purposes-count-${policy.id}`}>
                      {" "}
                      {getPurposesCount(policy)} purposes
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell className="text-right">
                    {" "}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(policy)}
                      data-testid={`button-edit-policy-${policy.id}`}
                      aria-label={`Edit policy ${policy.name}`}
                    >
                      {" "}
                      <Pencil className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))}
            </TableBody>{" "}
          </Table>
        )}
      </CardContent>{" "}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editingPolicy ? "Edit Policy" : "Create Policy"}</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {editingPolicy ? "Update consent policy details" : "Create a new consent policy"}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {" "}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Name</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        {...field}
                        placeholder="e.g., Cookie Policy"
                        data-testid="input-policy-name"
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
                        {...field}
                        placeholder="Describe the policy..."
                        data-testid="input-policy-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="version"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Version</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input {...field} placeholder="1.0" data-testid="input-policy-version" />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-md border p-3">
                    {" "}
                    <div className="space-y-0.5">
                      {" "}
                      <FormLabel>Active</FormLabel>{" "}
                      <FormDescription>
                        Enable this policy for consent collection
                      </FormDescription>{" "}
                    </div>{" "}
                    <FormControl>
                      {" "}
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-policy-active"
                      />{" "}
                    </FormControl>{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="purposes"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Purposes</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        {...field}
                        placeholder="Enter purposes (one per line)..."
                        className="min-h-[100px]"
                        data-testid="input-policy-purposes"
                      />{" "}
                    </FormControl>{" "}
                    <FormDescription>Enter each purpose on a new line</FormDescription>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  data-testid="button-cancel-policy"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit-policy"
                >
                  {" "}
                  {editingPolicy ? "Update" : "Create"}
                </Button>{" "}
              </div>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </Card>
  );
}

function CategoriesTab() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CmsCookieCategory | null>(null);
  const { toast } = useToast();

  const {
    data: categories,
    isLoading,
    isError,
  } = useQuery<CmsCookieCategory[]>({
    queryKey: ["/api/consent/cookie-categories"],
  });

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      isRequired: false,
      cookies: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CategoryFormValues) => {
      const cookies = data.cookies
        ? data.cookies
            .split("\n")
            .map((c) => c.trim())
            .filter(Boolean)
        : [];
      return apiRequest("POST", "/api/consent/cookie-categories", {
        name: data.name,
        description: data.description || "",
        isRequired: data.isRequired,
        cookies,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent/cookie-categories"] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Category Created", description: "Cookie category created successfully." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create cookie category.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CategoryFormValues }) => {
      const cookies = data.cookies
        ? data.cookies
            .split("\n")
            .map((c) => c.trim())
            .filter(Boolean)
        : [];
      return apiRequest("PATCH", `/api/consent/cookie-categories/${id}`, {
        name: data.name,
        description: data.description || "",
        isRequired: data.isRequired,
        cookies,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent/cookie-categories"] });
      setIsDialogOpen(false);
      setEditingCategory(null);
      form.reset();
      toast({ title: "Category Updated", description: "Cookie category updated successfully." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update cookie category.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (category: CmsCookieCategory) => {
    setEditingCategory(category);
    const cookies = Array.isArray(category.cookies)
      ? (category.cookies as string[]).join("\n")
      : "";
    form.reset({
      name: category.name,
      description: category.description || "",
      isRequired: category.isRequired ?? false,
      cookies,
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingCategory(null);
    form.reset({
      name: "",
      isRequired: false,
      cookies: "",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: CategoryFormValues) => {
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getCookiesCount = (category: CmsCookieCategory) => {
    return Array.isArray(category.cookies) ? (category.cookies as string[]).length : 0;
  };

  if (isLoading) {
    return (
      <Card>
        {" "}
        <CardContent className="p-6 space-y-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <CardTitle>Cookie Categories</CardTitle>{" "}
          <CardDescription>Define cookie categories for your consent</CardDescription>{" "}
        </div>{" "}
        <Button onClick={handleCreate} data-testid="button-create-category">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Create Category
        </Button>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {!categories || categories.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {" "}
            <Cookie className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
            <p>No cookie categories found</p>{" "}
            <p className="text-sm">Create categories like Essential, Analytics, Marketing</p>{" "}
          </div>
        ) : (
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Name</TableHead> <TableHead>Description</TableHead>{" "}
                <TableHead>Required</TableHead> <TableHead>Cookies</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {categories.map((category) => (
                <TableRow key={category.id} data-testid={`row-category-${category.id}`}>
                  {" "}
                  <TableCell>
                    {" "}
                    <p className="font-medium" data-testid={`text-category-name-${category.id}`}>
                      {category.name}
                    </p>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {category.description || "-"}
                    </p>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    {category.isRequired ? (
                      <Badge
                        variant="outline"
                        className="bg-blue-500/10 text-blue-700 dark:text-blue-400 gap-1"
                      >
                        {" "}
                        <Shield className="h-3 w-3" /> Required
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Optional</Badge>
                    )}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge variant="secondary" data-testid={`badge-cookies-count-${category.id}`}>
                      {" "}
                      {getCookiesCount(category)} cookies
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell className="text-right">
                    {" "}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleEdit(category)}
                      data-testid={`button-edit-category-${category.id}`}
                      aria-label={`Edit category ${category.name}`}
                    >
                      {" "}
                      <Pencil className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))}
            </TableBody>{" "}
          </Table>
        )}
      </CardContent>{" "}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editingCategory ? "Edit Category" : "Create Category"}</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {editingCategory ? "Update cookie category details" : "Create a new cookie category"}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {" "}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Name</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        {...field}
                        placeholder="e.g., Analytics"
                        data-testid="input-category-name"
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
                        {...field}
                        placeholder="Describe this cookie category..."
                        data-testid="input-category-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="isRequired"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-3 rounded-md border p-3">
                    {" "}
                    <FormControl>
                      {" "}
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-category-required"
                      />{" "}
                    </FormControl>{" "}
                    <div className="space-y-0.5">
                      {" "}
                      <FormLabel className="cursor-pointer">Required Category</FormLabel>{" "}
                      <FormDescription>
                        Users cannot opt out of required cookies
                      </FormDescription>{" "}
                    </div>{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="cookies"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Cookies</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        {...field}
                        placeholder="Enter cookie names (one per line)..."
                        className="min-h-[100px]"
                        data-testid="input-category-cookies"
                      />{" "}
                    </FormControl>{" "}
                    <FormDescription>List individual cookies in this category</FormDescription>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  data-testid="button-cancel-category"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit-category"
                >
                  {" "}
                  {editingCategory ? "Update" : "Create"}
                </Button>{" "}
              </div>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </Card>
  );
}

function BannersTab() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<CmsBannerConfiguration | null>(null);
  const [previewBanner, setPreviewBanner] = useState<CmsBannerConfiguration | null>(null);
  const { toast } = useToast();

  const {
    data: banners,
    isLoading,
    isError,
  } = useQuery<CmsBannerConfiguration[]>({
    queryKey: ["/api/consent/banners"],
  });

  const form = useForm<BannerFormValues>({
    resolver: zodResolver(bannerFormSchema),
    defaultValues: {
      name: "",
      position: "bottom",
      showPreferences: true,
      themeColors: {
        background: "#ffffff",
        text: "#333333",
        buttonBackground: "#2563eb",
        buttonText: "#ffffff",
      },
      contentTitle: "Cookie Preferences",
      contentDescription: "We use cookies to enhance your experience.",
      contentAcceptButton: "Accept All",
      contentRejectButton: "Reject All",
      contentPreferencesButton: "Preferences",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: BannerFormValues) => {
      return apiRequest("POST", "/api/consent/banners", {
        name: data.name,
        position: data.position,
        showPreferences: data.showPreferences,
        theme: data.themeColors,
        content: {
          title: data.contentTitle,
          description: data.contentDescription,
          acceptButton: data.contentAcceptButton,
          rejectButton: data.contentRejectButton,
          preferencesButton: data.contentPreferencesButton,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent/banners"] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Banner Created", description: "Banner configuration created successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create banner configuration.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: BannerFormValues }) => {
      return apiRequest("PATCH", `/api/consent/banners/${id}`, {
        name: data.name,
        position: data.position,
        showPreferences: data.showPreferences,
        theme: data.themeColors,
        content: {
          title: data.contentTitle,
          description: data.contentDescription,
          acceptButton: data.contentAcceptButton,
          rejectButton: data.contentRejectButton,
          preferencesButton: data.contentPreferencesButton,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent/banners"] });
      setIsDialogOpen(false);
      setEditingBanner(null);
      form.reset();
      toast({ title: "Banner Updated", description: "Banner configuration updated successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update banner configuration.",
        variant: "destructive",
      });
    },
  });

  const activateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/consent/banners/${id}/activate`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent/banners"] });
      toast({ title: "Banner Activated", description: "This banner is now active and will be" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to activate banner.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (banner: CmsBannerConfiguration) => {
    setEditingBanner(banner);
    const theme = (banner.theme as any) || {};
    const content = (banner.content as any) || {};
    form.reset({
      name: banner.name,
      position: banner.position || "bottom",
      showPreferences: banner.showPreferences ?? true,
      themeColors: {
        background: theme.background || "#ffffff",
        text: theme.text || "#333333",
        buttonBackground: theme.buttonBackground || "#2563eb",
        buttonText: theme.buttonText || "#ffffff",
      },
      contentTitle: content.title || "Cookie Preferences",
      contentDescription: content.description || "We use cookies to enhance your experience.",
      contentAcceptButton: content.acceptButton || "Accept All",
      contentRejectButton: content.rejectButton || "Reject All",
      contentPreferencesButton: content.preferencesButton || "Preferences",
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingBanner(null);
    form.reset({
      name: "",
      position: "bottom",
      showPreferences: true,
      themeColors: {
        background: "#ffffff",
        text: "#333333",
        buttonBackground: "#2563eb",
        buttonText: "#ffffff",
      },
      contentTitle: "Cookie Preferences",
      contentDescription: "We use cookies to enhance your experience.",
      contentAcceptButton: "Accept All",
      contentRejectButton: "Reject All",
      contentPreferencesButton: "Preferences",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: BannerFormValues) => {
    if (editingBanner) {
      updateMutation.mutate({ id: editingBanner.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <Card>
        {" "}
        <CardContent className="p-6 space-y-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <>
      {" "}
      <Card>
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle>Banner Configurations</CardTitle>{" "}
            <CardDescription>Design and manage your cookie consent banners</CardDescription>{" "}
          </div>{" "}
          <Button onClick={handleCreate} data-testid="button-create-banner">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Create Banner
          </Button>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {!banners || banners.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <Palette className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No banner configurations found</p>{" "}
              <p className="text-sm">Create a banner to display to your website visitors</p>{" "}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {banners.map((banner) => {
                const theme = (banner.theme as any) || {};
                const content = (banner.content as any) || {};
                return (
                  <Card
                    key={banner.id}
                    className="relative"
                    data-testid={`card-banner-${banner.id}`}
                  >
                    {" "}
                    {banner.isActive && (
                      <Badge className="absolute top-2 right-2 bg-green-500">Active</Badge>
                    )}
                    <CardHeader className="pb-2">
                      {" "}
                      <CardTitle className="text-lg" data-testid={`text-banner-name-${banner.id}`}>
                        {banner.name}
                      </CardTitle>{" "}
                      <CardDescription>
                        Position: {banner.position || "bottom"}
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-3">
                      {" "}
                      <div
                        className="p-3 rounded-md border text-sm"
                        style={{
                          backgroundColor: theme.background || "#ffffff",
                          color: theme.text || "#333333",
                        }}
                      >
                        {" "}
                        <p className="font-semibold mb-1">
                          {content.title || "Cookie Preferences"}
                        </p>{" "}
                        <p className="text-xs opacity-80 line-clamp-2">
                          {content.description || "We use cookies..."}
                        </p>{" "}
                      </div>{" "}
                      <div className="flex gap-2 flex-wrap">
                        {" "}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setPreviewBanner(banner)}
                          data-testid={`button-preview-banner-${banner.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4 mr-1" /> Preview
                        </Button>{" "}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(banner)}
                          data-testid={`button-edit-banner-${banner.id}`}
                          aria-label={`Edit banner ${banner.name}`}
                        >
                          {" "}
                          <Pencil className="h-4 w-4 mr-1" /> Edit
                        </Button>{" "}
                        {!banner.isActive && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => activateMutation.mutate(banner.id)}
                            disabled={activateMutation.isPending}
                            data-testid={`button-activate-banner-${banner.id}`}
                          >
                            {" "}
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Activate
                          </Button>
                        )}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{editingBanner ? "Edit Banner" : "Create Banner"}</DialogTitle>{" "}
            <DialogDescription>
              Configure your consent banner appearance and content
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {" "}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Name</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        {...field}
                        placeholder="e.g., Default Banner"
                        data-testid="input-banner-name"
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
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Position</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-banner-position">
                            {" "}
                            <SelectValue placeholder="Select position" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="top">Top</SelectItem>{" "}
                          <SelectItem value="bottom">Bottom</SelectItem>{" "}
                          <SelectItem value="center">Center (Modal)</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="showPreferences"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-md border p-3">
                      {" "}
                      <FormLabel>Show Preferences Button</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-banner-preferences"
                        />{" "}
                      </FormControl>{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="font-medium">Theme Colors</h4>{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="themeColors.background"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Background</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <div className="flex gap-2">
                            {" "}
                            <input
                              type="color"
                              value={field.value}
                              onChange={field.onChange}
                              className="h-9 w-12 rounded cursor-pointer"
                              data-testid="input-banner-bg-color"
                            />{" "}
                            <Input
                              {...field}
                              className="flex-1"
                              data-testid="input-banner-bg-hex"
                            />{" "}
                          </div>{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="themeColors.text"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Text Color</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <div className="flex gap-2">
                            {" "}
                            <input
                              type="color"
                              value={field.value}
                              onChange={field.onChange}
                              className="h-9 w-12 rounded cursor-pointer"
                              data-testid="input-banner-text-color"
                            />{" "}
                            <Input
                              {...field}
                              className="flex-1"
                              data-testid="input-banner-text-hex"
                            />{" "}
                          </div>{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="themeColors.buttonBackground"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Button Background</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <div className="flex gap-2">
                            {" "}
                            <input
                              type="color"
                              value={field.value}
                              onChange={field.onChange}
                              className="h-9 w-12 rounded cursor-pointer"
                              data-testid="input-banner-btn-bg-color"
                            />{" "}
                            <Input
                              {...field}
                              className="flex-1"
                              data-testid="input-banner-btn-bg-hex"
                            />{" "}
                          </div>{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="themeColors.buttonText"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Button Text</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <div className="flex gap-2">
                            {" "}
                            <input
                              type="color"
                              value={field.value}
                              onChange={field.onChange}
                              className="h-9 w-12 rounded cursor-pointer"
                              data-testid="input-banner-btn-text-color"
                            />{" "}
                            <Input
                              {...field}
                              className="flex-1"
                              data-testid="input-banner-btn-text-hex"
                            />{" "}
                          </div>{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="font-medium">Content</h4>{" "}
                <FormField
                  control={form.control}
                  name="contentTitle"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Title</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="Cookie Preferences"
                          data-testid="input-banner-title"
                        />{" "}
                      </FormControl>{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="contentDescription"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Description</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          {...field}
                          placeholder="We use cookies to enhance your experience..."
                          data-testid="input-banner-description"
                        />{" "}
                      </FormControl>{" "}
                    </FormItem>
                  )}
                />{" "}
                <div className="grid grid-cols-3 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="contentAcceptButton"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Accept Button</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            {...field}
                            placeholder="Accept All"
                            data-testid="input-banner-accept-btn"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="contentRejectButton"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Reject Button</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            {...field}
                            placeholder="Reject All"
                            data-testid="input-banner-reject-btn"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="contentPreferencesButton"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Preferences Button</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            {...field}
                            placeholder="Preferences"
                            data-testid="input-banner-prefs-btn"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  data-testid="button-cancel-banner"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit-banner"
                >
                  {" "}
                  {editingBanner ? "Update" : "Create"}
                </Button>{" "}
              </div>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={!!previewBanner} onOpenChange={() => setPreviewBanner(null)}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Banner Preview</DialogTitle>{" "}
            <DialogDescription>
              This is how your banner will appear to visitors
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {previewBanner && <BannerPreview banner={previewBanner} />}
        </DialogContent>{" "}
      </Dialog>{" "}
    </>
  );
}

function BannerPreview({ banner }: { banner: CmsBannerConfiguration }) {
  const theme = (banner.theme as any) || {};
  const content = (banner.content as any) || {};

  const positionClasses: Record<string, string> = {
    top: "rounded-b-lg",
    bottom: "rounded-t-lg",
    center: "rounded-lg shadow-lg",
  };

  return (
    <div className="p-4 border rounded-lg bg-muted/50">
      {" "}
      <div className="text-xs text-muted-foreground mb-2">
        Position: {banner.position || "bottom"}
      </div>{" "}
      <div
        className={`p-6 ${positionClasses[banner.position || "bottom"]}`}
        style={{
          backgroundColor: theme.background || "#ffffff",
          color: theme.text || "#333333",
        }}
        data-testid="preview-banner-container"
      >
        {" "}
        <h3 className="font-semibold text-lg mb-2">{content.title || "Cookie Preferences"}</h3>{" "}
        <p className="text-sm mb-4 opacity-80">
          {content.description || "We use cookies to enhance your experience."}
        </p>{" "}
        <div className="flex gap-2 flex-wrap">
          {" "}
          <button
            className="px-4 py-2 rounded text-sm font-medium"
            style={{
              backgroundColor: theme.buttonBackground || "#2563eb",
              color: theme.buttonText || "#ffffff",
            }}
          >
            {" "}
            {content.acceptButton || "Accept All"}
          </button>{" "}
          <button
            className="px-4 py-2 rounded text-sm font-medium border"
            style={{
              borderColor: theme.text || "#333333",
              color: theme.text || "#333333",
            }}
          >
            {" "}
            {content.rejectButton || "Reject All"}
          </button>{" "}
          {banner.showPreferences && (
            <button
              className="px-4 py-2 rounded text-sm font-medium underline"
              style={{ color: theme.text || "#333333" }}
            >
              {" "}
              {content.preferencesButton || "Preferences"}
            </button>
          )}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

function RecordsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const {
    data: records,
    isLoading,
    isError,
  } = useQuery<CmsConsentRecord[]>({
    queryKey: ["/api/consent/records"],
  });

  const filteredRecords = useMemo(() => {
    if (!records) return [];
    return records.filter((record) => {
      const matchesSearch =
        !searchQuery ||
        (record.visitorId || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (record.ipAddress || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || record.consentStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [records, searchQuery, statusFilter]);

  const formatCategories = (categories: unknown) => {
    if (Array.isArray(categories)) {
      return (categories as string[]).slice(0, 3).join(", ") + (categories.length > 3 ? "..." : "");
    }
    return "-";
  };

  if (isLoading) {
    return (
      <Card>
        {" "}
        <CardContent className="p-6 space-y-4">
          {" "}
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card>
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Consent Records</CardTitle>{" "}
        <CardDescription>View all recorded consent decisions from</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div className="flex gap-4 flex-wrap">
          {" "}
          <div className="relative flex-1 min-w-[200px]">
            {" "}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
            <Input
              placeholder="Search by visitor ID or IP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-records"
            />{" "}
          </div>{" "}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            {" "}
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              {" "}
              <SelectValue placeholder="Filter by status" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Statuses</SelectItem>{" "}
              <SelectItem value="granted">Granted</SelectItem>{" "}
              <SelectItem value="denied">Denied</SelectItem>{" "}
              <SelectItem value="withdrawn">Withdrawn</SelectItem>{" "}
              <SelectItem value="expired">Expired</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        {filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {" "}
            <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
            <p>No consent records found</p>{" "}
            <p className="text-sm">
              Records will appear here when visitors interact with your consent banner
            </p>{" "}
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Visitor ID</TableHead> <TableHead>IP Address</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Categories</TableHead>{" "}
                  <TableHead>Policy Version</TableHead> <TableHead>Granted At</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredRecords.map((record) => (
                  <TableRow key={record.id} data-testid={`row-record-${record.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <code
                        className="text-xs bg-muted px-1 py-0.5 rounded"
                        data-testid={`text-visitor-id-${record.id}`}
                      >
                        {" "}
                        {record.visitorId || "-"}
                      </code>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <span className="text-sm" data-testid={`text-ip-address-${record.id}`}>
                        {" "}
                        {record.ipAddress || "-"}
                      </span>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <ConsentStatusBadge status={record.consentStatus} />{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <span
                        className="text-sm text-muted-foreground"
                        data-testid={`text-categories-${record.id}`}
                      >
                        {" "}
                        {formatCategories(record.categories)}
                      </span>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="secondary" data-testid={`badge-policy-version-${record.id}`}>
                        {" "}
                        {record.policyVersion || "-"}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <span
                        className="text-sm text-muted-foreground"
                        data-testid={`text-granted-at-${record.id}`}
                      >
                        {" "}
                        {record.grantedAt
                          ? format(new Date(record.grantedAt), "MMM d, yyyy HH:mm")
                          : "-"}
                      </span>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>
        )}
        {filteredRecords.length > 0 && (
          <div className="text-sm text-muted-foreground">
            {" "}
            Showing {filteredRecords.length} of {records?.length || 0} records
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

export function ConsentPlatformContent() {
  return <ConsentPlatform />;
}
