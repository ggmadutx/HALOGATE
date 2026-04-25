import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  User,
  Shield,
  Bell,
  Mail,
  MessageSquare,
  Cookie,
  Globe,
  Search,
  Pencil,
  History,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  Smartphone,
  Send,
  Share2,
  Eye,
  TrendingUp,
} from "lucide-react";
import type { ConsentPreference } from "@shared/schema";
import { insertConsentPreferenceSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const consentFormSchema = z.object({
  dataSubjectId: z.string().min(1, "Data subject ID is required"),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
  userId: z.string().optional(),
  marketingEmail: z.boolean().default(false),
  marketingSms: z.boolean().default(false),
  marketingPush: z.boolean().default(false),
  marketingPostal: z.boolean().default(false),
  cookieNecessary: z.boolean().default(true),
  cookieAnalytics: z.boolean().default(false),
  cookieMarketing: z.boolean().default(false),
  cookieFunctional: z.boolean().default(false),
  thirdPartySharing: z.boolean().default(false),
  crossBorderTransfer: z.boolean().default(false),
  gpcSignalReceived: z.boolean().default(false),
  gpcHonored: z.boolean().default(false),
  collectionMethod: z.string().optional(),
  collectionSource: z.string().optional(),
  consentVersion: z.string().optional(),
});

type ConsentFormValues = z.infer<typeof consentFormSchema>;

function StatusBadge({ status }: { status: "opted-in" | "opted-out" | "partial" }) {
  const config = {
    "opted-in": {
      bg: "bg-green-500/10 dark:bg-green-500/20",
      text: "text-green-700 dark:text-green-400",
      icon: <CheckCircle2 className="h-3 w-3" />,
    },
    "opted-out": {
      bg: "bg-red-500/10 dark:bg-red-500/20",
      text: "text-red-700 dark:text-red-400",
      icon: <XCircle className="h-3 w-3" />,
    },
    partial: {
      bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
      text: "text-yellow-700 dark:text-yellow-400",
      icon: <AlertCircle className="h-3 w-3" />,
    },
  };
  const c = config[status];
  return (
    <Badge
      variant="outline"
      className={`${c.bg} ${c.text} gap-1`}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {c.icon}
      {status === "opted-in" ? "Opted In" : status === "opted-out" ? "Opted Out" : "Partial"}
    </Badge>
  );
}

function getConsentStatus(pref: ConsentPreference): "opted-in" | "opted-out" | "partial" {
  const marketingCount = [
    pref.marketingEmail,
    pref.marketingSms,
    pref.marketingPush,
    pref.marketingPostal,
  ].filter(Boolean).length;
  const cookieCount = [pref.cookieAnalytics, pref.cookieMarketing, pref.cookieFunctional].filter(
    Boolean,
  ).length;
  const sharingCount = [pref.thirdPartySharing, pref.crossBorderTransfer].filter(Boolean).length;

  const total = marketingCount + cookieCount + sharingCount;
  const max = 4 + 3 + 2; // max possible opt-ins

  if (total === 0) return "opted-out";
  if (total === max) return "opted-in";
  return "partial";
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
}: {
  title: string;
  value: string | number;
  icon: typeof Users;
  description?: string;
  trend?: number;
}) {
  return (
    <Card data-testid={`stat-card-${title.toLowerCase().replace(/\s/g, "-")}`}>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        {" "}
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>{" "}
        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="text-2xl font-bold">{value}</div>{" "}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        {trend !== undefined && (
          <div className="flex items-center gap-1 mt-1">
            {" "}
            <TrendingUp className="h-3 w-3 text-green-500" />{" "}
            <span className="text-xs text-green-600 dark:text-green-400">+{trend}%</span>{" "}
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function RateProgress({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Mail;
}) {
  return (
    <div className="space-y-2" data-testid={`rate-${label.toLowerCase().replace(/\s/g, "-")}`}>
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <Icon className="h-4 w-4 text-muted-foreground" />{" "}
          <span className="text-sm font-medium">{label}</span>{" "}
        </div>{" "}
        <span className="text-sm text-muted-foreground">{value}%</span>{" "}
      </div>{" "}
      <Progress value={value} className="h-2" />{" "}
    </div>
  );
}

export default function ConsentPreferenceCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedPreference, setSelectedPreference] = useState<ConsentPreference | null>(null);
  const [editingPreference, setEditingPreference] = useState<ConsentPreference | null>(null);
  const { toast } = useToast();

  const {
    data: preferences,
    isLoading,
    isError,
  } = useQuery<ConsentPreference[]>({
    queryKey: ["/api/enterprise/consent-preferences"],
  });

  const form = useForm<ConsentFormValues>({
    resolver: zodResolver(consentFormSchema),
    defaultValues: {
      dataSubjectId: "",
      email: "",
      userId: "",
      marketingEmail: false,
      marketingSms: false,
      marketingPush: false,
      marketingPostal: false,
      cookieNecessary: true,
      cookieAnalytics: false,
      cookieMarketing: false,
      cookieFunctional: false,
      thirdPartySharing: false,
      crossBorderTransfer: false,
      gpcSignalReceived: false,
      gpcHonored: false,
      collectionMethod: "",
      collectionSource: "",
      consentVersion: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ConsentFormValues) => {
      return apiRequest("POST", "/api/enterprise/consent-preferences", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/consent-preferences"] });
      setIsFormOpen(false);
      form.reset();
      toast({ title: "Consent Record Created", description: "The consent preference saved." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create consent record.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ConsentFormValues> }) => {
      return apiRequest("PATCH", `/api/enterprise/consent-preferences/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/consent-preferences"] });
      setIsFormOpen(false);
      setEditingPreference(null);
      form.reset();
      toast({ title: "Consent Record Updated", description: "The consent preference updated." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update consent record.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (pref: ConsentPreference) => {
    setEditingPreference(pref);
    form.reset({
      dataSubjectId: pref.dataSubjectId,
      email: pref.email || "",
      userId: pref.userId || "",
      marketingEmail: pref.marketingEmail || false,
      marketingSms: pref.marketingSms || false,
      marketingPush: pref.marketingPush || false,
      marketingPostal: pref.marketingPostal || false,
      cookieNecessary: pref.cookieNecessary ?? true,
      cookieAnalytics: pref.cookieAnalytics || false,
      cookieMarketing: pref.cookieMarketing || false,
      cookieFunctional: pref.cookieFunctional || false,
      thirdPartySharing: pref.thirdPartySharing || false,
      crossBorderTransfer: pref.crossBorderTransfer || false,
      gpcSignalReceived: pref.gpcSignalReceived || false,
      gpcHonored: pref.gpcHonored || false,
      collectionMethod: pref.collectionMethod || "",
      collectionSource: pref.collectionSource || "",
      consentVersion: pref.consentVersion || "",
    });
    setIsFormOpen(true);
  };

  const handleView = (pref: ConsentPreference) => {
    setSelectedPreference(pref);
    setIsViewOpen(true);
  };

  const onSubmit = (data: ConsentFormValues) => {
    if (editingPreference) {
      updateMutation.mutate({ id: editingPreference.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredPreferences = useMemo(() => {
    if (!preferences) return [];
    return preferences.filter((pref) => {
      const matchesSearch =
        pref.dataSubjectId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (pref.email || "").toLowerCase().includes(searchQuery.toLowerCase());

      if (statusFilter === "all") return matchesSearch;
      return matchesSearch && getConsentStatus(pref) === statusFilter;
    });
  }, [preferences, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    if (!preferences || preferences.length === 0)
      return {
        total: 0,
        emailRate: 0,
        smsRate: 0,
        pushRate: 0,
        postalRate: 0,
        analyticsRate: 0,
        gpcRate: 0,
        webForm: 0,
        api: 0,
        mobileApp: 0,
        inPerson: 0,
      };

    const total = preferences.length;
    const emailRate = Math.round(
      (preferences.filter((p) => p.marketingEmail).length / total) * 100,
    );
    const smsRate = Math.round((preferences.filter((p) => p.marketingSms).length / total) * 100);
    const pushRate = Math.round((preferences.filter((p) => p.marketingPush).length / total) * 100);
    const postalRate = Math.round(
      (preferences.filter((p) => p.marketingPostal).length / total) * 100,
    );
    const analyticsRate = Math.round(
      (preferences.filter((p) => p.cookieAnalytics).length / total) * 100,
    );
    const gpcReceived = preferences.filter((p) => p.gpcSignalReceived).length;
    const gpcHonored = preferences.filter((p) => p.gpcSignalReceived && p.gpcHonored).length;
    const gpcRate = gpcReceived > 0 ? Math.round((gpcHonored / gpcReceived) * 100) : 100;

    const webForm = preferences.filter((p) => p.collectionMethod === "web_form").length;
    const api = preferences.filter((p) => p.collectionMethod === "api").length;
    const mobileApp = preferences.filter((p) => p.collectionMethod === "mobile_app").length;
    const inPerson = preferences.filter((p) => p.collectionMethod === "in_person").length;

    return {
      total,
      emailRate,
      smsRate,
      pushRate,
      postalRate,
      analyticsRate,
      gpcRate,
      webForm,
      api,
      mobileApp,
      inPerson,
    };
  }, [preferences]);

  return (
    <div className="space-y-6" data-testid="page-consent-preference-center">
      {" "}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {" "}
        <div>
          {" "}
          <h1
            className="text-2xl font-semibold flex items-center gap-2"
            data-testid="text-page-title"
          >
            {" "}
            <Shield className="h-6 w-6" /> Consent Preference Center
          </h1>{" "}
          <p className="text-muted-foreground mt-1">Manage omnichannel consent preferences</p>{" "}
        </div>{" "}
        <Button
          onClick={() => {
            setEditingPreference(null);
            form.reset();
            setIsFormOpen(true);
          }}
          data-testid="button-add-consent"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Add Consent Record
        </Button>{" "}
      </div>{" "}
      <Tabs defaultValue="overview" className="space-y-6">
        {" "}
        <TabsList data-testid="tabs-consent">
          {" "}
          <TabsTrigger value="overview" data-testid="tab-overview">
            Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="statistics" data-testid="tab-statistics">
            Statistics
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="statistics" className="space-y-6">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {" "}
            <StatCard title="Total Data Subjects" value={stats.total} icon={Users} />{" "}
            <StatCard title="Email Opt-in Rate" value={`${stats.emailRate}%`} icon={Mail} />{" "}
            <StatCard
              title="GPC Compliance"
              value={`${stats.gpcRate}%`}
              icon={Globe}
              description="Signals honored"
            />{" "}
            <StatCard
              title="Analytics Cookies"
              value={`${stats.analyticsRate}%`}
              icon={Cookie}
            />{" "}
          </div>{" "}
          <div className="grid gap-6 md:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Bell className="h-5 w-5" /> Marketing Channel Opt-in Rates
                </CardTitle>{" "}
                <CardDescription>
                  Percentage of data subjects who have opted in
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <RateProgress label="Email Marketing" value={stats.emailRate} icon={Mail} />{" "}
                <RateProgress label="SMS Marketing" value={stats.smsRate} icon={MessageSquare} />{" "}
                <RateProgress label="Push Notifications" value={stats.pushRate} icon={Smartphone} />{" "}
                <RateProgress label="Postal Marketing" value={stats.postalRate} icon={Send} />{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Globe className="h-5 w-5" /> Collection Source Breakdown
                </CardTitle>{" "}
                <CardDescription>How consent was collected</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">Web Form</span>{" "}
                  <Badge variant="secondary">{stats.webForm}</Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">API Integration</span>{" "}
                  <Badge variant="secondary">{stats.api}</Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">Mobile App</span>{" "}
                  <Badge variant="secondary">{stats.mobileApp}</Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">In Person</span>{" "}
                  <Badge variant="secondary">{stats.inPerson}</Badge>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="overview" className="space-y-4">
          {" "}
          <div className="flex flex-col gap-4 sm:flex-row">
            {" "}
            <div className="relative flex-1">
              {" "}
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />{" "}
              <Input
                placeholder="Search by email or data subject ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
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
                <SelectItem value="all">All Status</SelectItem>{" "}
                <SelectItem value="opted-in">Opted In</SelectItem>{" "}
                <SelectItem value="opted-out">Opted Out</SelectItem>{" "}
                <SelectItem value="partial">Partial</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardContent className="p-0">
              {" "}
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {" "}
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : filteredPreferences.length === 0 ? (
                <div className="p-12 text-center">
                  {" "}
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                  <h3 className="text-lg font-medium">No consent records found</h3>{" "}
                  <p className="text-muted-foreground mt-1">
                    {" "}
                    {searchQuery || statusFilter !== "all"
                      ? "Try adjusting your search or filters"
                      : "No consent preference records yet."}
                  </p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Data Subject</TableHead> <TableHead>Email</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Collection Method</TableHead>{" "}
                      <TableHead>Last Updated</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {filteredPreferences.map((pref) => (
                      <TableRow key={pref.id} data-testid={`row-consent-${pref.id}`}>
                        {" "}
                        <TableCell className="font-medium">{pref.dataSubjectId}</TableCell>{" "}
                        <TableCell>{pref.email || "-"}</TableCell>{" "}
                        <TableCell>
                          <StatusBadge status={getConsentStatus(pref)} />
                        </TableCell>{" "}
                        <TableCell className="capitalize">
                          {pref.collectionMethod?.replace("_", " ") || "-"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {pref.lastUpdatedAt
                            ? format(new Date(pref.lastUpdatedAt), "MMM d, yyyy")
                            : "-"}
                        </TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          <div className="flex items-center justify-end gap-1">
                            {" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleView(pref)}
                              data-testid={`button-view-${pref.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4" />{" "}
                            </Button>{" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(pref)}
                              data-testid={`button-edit-${pref.id}`}
                            >
                              {" "}
                              <Pencil className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Sheet open={isViewOpen} onOpenChange={setIsViewOpen}>
        {" "}
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          {" "}
          <SheetHeader>
            {" "}
            <SheetTitle className="flex items-center gap-2">
              {" "}
              <User className="h-5 w-5" /> Consent Record Details
            </SheetTitle>{" "}
            <SheetDescription>
              {" "}
              View consent preferences for this data subject
            </SheetDescription>{" "}
          </SheetHeader>{" "}
          {selectedPreference && (
            <div className="space-y-6 mt-6">
              {" "}
              <div className="space-y-3">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <User className="h-4 w-4" /> Data Subject Identification
                </h4>{" "}
                <div className="grid gap-2 text-sm">
                  {" "}
                  <div className="flex justify-between">
                    {" "}
                    <span className="text-muted-foreground">Subject ID</span>{" "}
                    <span className="font-mono" data-testid="text-subject-id">
                      {selectedPreference.dataSubjectId}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex justify-between">
                    {" "}
                    <span className="text-muted-foreground">Email</span>{" "}
                    <span data-testid="text-email">{selectedPreference.email || "-"}</span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Mail className="h-4 w-4" /> Marketing Channel Preferences
                </h4>{" "}
                <div className="space-y-3">
                  {" "}
                  <PreferenceRow
                    label="Email Marketing"
                    checked={selectedPreference.marketingEmail}
                    icon={Mail}
                  />{" "}
                  <PreferenceRow
                    label="SMS Marketing"
                    checked={selectedPreference.marketingSms}
                    icon={MessageSquare}
                  />{" "}
                  <PreferenceRow
                    label="Push Notifications"
                    checked={selectedPreference.marketingPush}
                    icon={Bell}
                  />{" "}
                  <PreferenceRow
                    label="Postal Marketing"
                    checked={selectedPreference.marketingPostal}
                    icon={Send}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Cookie className="h-4 w-4" /> Cookie Preferences
                </h4>{" "}
                <div className="space-y-3">
                  {" "}
                  <PreferenceRow label="Necessary" checked={true} disabled icon={Cookie} />{" "}
                  <PreferenceRow
                    label="Analytics"
                    checked={selectedPreference.cookieAnalytics}
                    icon={Cookie}
                  />{" "}
                  <PreferenceRow
                    label="Marketing"
                    checked={selectedPreference.cookieMarketing}
                    icon={Cookie}
                  />{" "}
                  <PreferenceRow
                    label="Functional"
                    checked={selectedPreference.cookieFunctional}
                    icon={Cookie}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Share2 className="h-4 w-4" /> Data Sharing Preferences
                </h4>{" "}
                <div className="space-y-3">
                  {" "}
                  <PreferenceRow
                    label="Third-party Sharing"
                    checked={selectedPreference.thirdPartySharing}
                    icon={Share2}
                  />{" "}
                  <PreferenceRow
                    label="Cross-border Transfer"
                    checked={selectedPreference.crossBorderTransfer}
                    icon={Globe}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Shield className="h-4 w-4" /> Global Privacy Control (GPC)
                </h4>{" "}
                <div className="space-y-2 text-sm">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-muted-foreground">GPC Signal Received</span>{" "}
                    {selectedPreference.gpcSignalReceived ? (
                      <Badge
                        variant="outline"
                        className="bg-blue-500/10 text-blue-700 dark:text-blue-400"
                      >
                        Received
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-muted text-muted-foreground">
                        Not Received
                      </Badge>
                    )}
                  </div>{" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-muted-foreground">GPC Honored</span>{" "}
                    {selectedPreference.gpcHonored ? (
                      <Badge
                        variant="outline"
                        className="bg-green-500/10 text-green-700 dark:text-green-400"
                      >
                        Honored
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-muted text-muted-foreground">
                        Not Honored
                      </Badge>
                    )}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Globe className="h-4 w-4" /> Consent Collection Info
                </h4>{" "}
                <div className="grid gap-2 text-sm">
                  {" "}
                  <div className="flex justify-between">
                    {" "}
                    <span className="text-muted-foreground">Collection Method</span>{" "}
                    <span className="capitalize">
                      {selectedPreference.collectionMethod?.replace("_", " ") || "-"}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex justify-between">
                    {" "}
                    <span className="text-muted-foreground">Collection Source</span>{" "}
                    <span>{selectedPreference.collectionSource || "-"}</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between">
                    {" "}
                    <span className="text-muted-foreground">Consent Version</span>{" "}
                    <span>{selectedPreference.consentVersion || "-"}</span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {selectedPreference.changeHistory &&
                Array.isArray(selectedPreference.changeHistory) &&
                selectedPreference.changeHistory.length > 0 && (
                  <>
                    {" "}
                    <Separator />{" "}
                    <div className="space-y-3">
                      {" "}
                      <h4 className="text-sm font-medium flex items-center gap-2">
                        {" "}
                        <History className="h-4 w-4" /> Change History
                      </h4>{" "}
                      <ScrollArea className="h-48">
                        {" "}
                        <div className="space-y-3">
                          {" "}
                          {(
                            selectedPreference.changeHistory as Array<{
                              date: string;
                              action: string;
                              previousValue: any;
                              newValue: any;
                              source: string;
                            }>
                          ).map((entry, index) => (
                            <div
                              key={index}
                              className="text-sm border-l-2 border-muted pl-3 py-1"
                              data-testid={`history-entry-${index}`}
                            >
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <span className="font-medium">{entry.action}</span>{" "}
                                <span className="text-xs text-muted-foreground">
                                  {" "}
                                  {format(new Date(entry.date), "MMM d, yyyy HH:mm")}
                                </span>{" "}
                              </div>{" "}
                              <div className="text-muted-foreground text-xs mt-1">
                                {" "}
                                {entry.previousValue !== undefined && (
                                  <span>
                                    Changed from{" "}
                                    <span className="font-mono">{String(entry.previousValue)}</span>{" "}
                                    to{" "}
                                  </span>
                                )}
                                <span className="font-mono">{String(entry.newValue)}</span>{" "}
                                {entry.source && <span className="ml-2">via {entry.source}</span>}
                              </div>{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </ScrollArea>{" "}
                    </div>{" "}
                  </>
                )}
              <div className="flex gap-2 pt-4">
                {" "}
                <Button variant="outline" onClick={() => setIsViewOpen(false)} className="flex-1">
                  {" "}
                  Close
                </Button>{" "}
                <Button
                  onClick={() => {
                    setIsViewOpen(false);
                    handleEdit(selectedPreference);
                  }}
                  className="flex-1"
                  data-testid="button-edit-from-view"
                >
                  {" "}
                  <Pencil className="h-4 w-4 mr-2" /> Edit
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </SheetContent>{" "}
      </Sheet>{" "}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5" />{" "}
              {editingPreference ? "Edit Consent Record" : "Add Consent Record"}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {editingPreference
                ? "Update the consent preferences for this data subject"
                : "Create a new consent preference record"}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {" "}
              <div className="space-y-4">
                {" "}
                <h4 className="text-sm font-medium">Data Subject Identification</h4>{" "}
                <div className="grid gap-4 sm:grid-cols-2">
                  {" "}
                  <FormField
                    control={form.control}
                    name="dataSubjectId"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Data Subject ID *</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., DS-12345"
                            {...field}
                            data-testid="input-data-subject-id"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Email</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            type="email"
                            placeholder="user@example.com"
                            {...field}
                            data-testid="input-email"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Mail className="h-4 w-4" /> Marketing Channel Preferences
                </h4>{" "}
                <div className="grid gap-4 sm:grid-cols-2">
                  {" "}
                  <FormField
                    control={form.control}
                    name="marketingEmail"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Email Marketing</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Receive marketing emails
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-marketing-email"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="marketingSms"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>SMS Marketing</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Receive marketing SMS
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-marketing-sms"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="marketingPush"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Push Notifications</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Receive push notifications
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-marketing-push"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="marketingPostal"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Postal Marketing</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Receive postal mail
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-marketing-postal"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Cookie className="h-4 w-4" /> Cookie Preferences
                </h4>{" "}
                <div className="grid gap-4 sm:grid-cols-2">
                  {" "}
                  <FormItem className="flex items-center justify-between rounded-lg border p-3 bg-muted/50">
                    {" "}
                    <div className="space-y-0.5">
                      {" "}
                      <FormLabel>Necessary Cookies</FormLabel>{" "}
                      <FormDescription className="text-xs">Always required</FormDescription>{" "}
                    </div>{" "}
                    <Switch checked={true} disabled data-testid="switch-cookie-necessary" />{" "}
                  </FormItem>{" "}
                  <FormField
                    control={form.control}
                    name="cookieAnalytics"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Analytics Cookies</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            For site analytics
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-cookie-analytics"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="cookieMarketing"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Marketing Cookies</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            For targeted ads
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-cookie-marketing"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="cookieFunctional"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Functional Cookies</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Enhanced functionality
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-cookie-functional"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Share2 className="h-4 w-4" /> Data Sharing Preferences
                </h4>{" "}
                <div className="grid gap-4 sm:grid-cols-2">
                  {" "}
                  <FormField
                    control={form.control}
                    name="thirdPartySharing"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Third-party Sharing</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Share with partners
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-third-party"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="crossBorderTransfer"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>Cross-border Transfer</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            International transfers
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-cross-border"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Shield className="h-4 w-4" /> Global Privacy Control (GPC)
                </h4>{" "}
                <div className="grid gap-4 sm:grid-cols-2">
                  {" "}
                  <FormField
                    control={form.control}
                    name="gpcSignalReceived"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>GPC Signal Received</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Browser sent GPC
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-gpc-received"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="gpcHonored"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel>GPC Honored</FormLabel>{" "}
                          <FormDescription className="text-xs">
                            Signal was respected
                          </FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-gpc-honored"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <Separator />{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Globe className="h-4 w-4" /> Consent Collection Info
                </h4>{" "}
                <div className="grid gap-4 sm:grid-cols-3">
                  {" "}
                  <FormField
                    control={form.control}
                    name="collectionMethod"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Collection Method</FormLabel>{" "}
                        <Select onValueChange={field.onChange} value={field.value}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-collection-method">
                              {" "}
                              <SelectValue placeholder="Select method" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="web_form">Web Form</SelectItem>{" "}
                            <SelectItem value="api">API</SelectItem>{" "}
                            <SelectItem value="mobile_app">Mobile App</SelectItem>{" "}
                            <SelectItem value="in_person">In Person</SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="collectionSource"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Collection Source</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., Website signup"
                            {...field}
                            data-testid="input-collection-source"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="consentVersion"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Consent Version</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., v2.1"
                            {...field}
                            data-testid="input-consent-version"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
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
                    : editingPreference
                      ? "Update"
                      : "Create"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

function PreferenceRow({
  label,
  checked,
  icon: Icon,
  disabled,
}: {
  label: string;
  checked?: boolean | null;
  icon: typeof Mail;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      {" "}
      <div className="flex items-center gap-2">
        {" "}
        <Icon className="h-4 w-4 text-muted-foreground" /> <span>{label}</span>{" "}
        {disabled && (
          <Badge variant="outline" className="text-xs">
            Required
          </Badge>
        )}
      </div>{" "}
      {checked ? (
        <Badge
          variant="outline"
          className="bg-green-500/10 text-green-700 dark:text-green-400 gap-1"
        >
          {" "}
          <CheckCircle2 className="h-3 w-3" /> Enabled
        </Badge>
      ) : (
        <Badge variant="outline" className="bg-muted text-muted-foreground gap-1">
          {" "}
          <XCircle className="h-3 w-3" /> Disabled
        </Badge>
      )}
    </div>
  );
}

export function ConsentPreferenceCenterContent() {
  return <ConsentPreferenceCenter />;
}
