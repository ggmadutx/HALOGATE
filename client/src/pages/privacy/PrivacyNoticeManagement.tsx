import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FileText,
  Globe,
  Scan,
  AlertTriangle,
  CheckCircle,
  Clock,
  Languages,
  Smartphone,
  Monitor,
  Shield,
  Eye,
  Users,
  RefreshCw,
  ExternalLink,
  Search,
  Plus,
  Settings,
  Fingerprint,
  Link2,
  Bell,
  TrendingUp,
  MapPin,
  Copy,
  Download,
  BarChart3,
  Zap,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

interface PrivacyNotice {
  id: string;
  name: string;
  type:
    | "privacy_policy"
    | "cookie_notice"
    | "terms_of_service"
    | "data_processing"
    | "consent_notice";
  status: "published" | "draft" | "outdated" | "review_needed";
  version: string;
  language: string;
  lastUpdated: string;
  nextReviewDate: string;
  publishedLocations: string[];
  viewCount: number;
  regulations: string[];
}

interface PropertyScan {
  id: string;
  url: string;
  type: "website" | "mobile_app" | "intranet";
  lastScanned: string;
  status: "healthy" | "warning" | "critical";
  issues: {
    type: string;
    message: string;
    severity: "low" | "medium" | "high";
  }[];
  noticesFound: number;
  outdatedNotices: number;
}

interface KnownUser {
  id: string;
  identifier: string;
  consentPreferences: Record<string, boolean>;
  lastUpdated: string;
  devices: number;
  region: string;
}

interface GPCSignal {
  detected: boolean;
  honoring: boolean;
  signalSource: string;
  timestamp: string;
}

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", region: "Global" },
  { code: "es", name: "Spanish", region: "Global" },
  { code: "fr", name: "French", region: "Global" },
  { code: "de", name: "German", region: "Europe" },
  { code: "it", name: "Italian", region: "Europe" },
  { code: "pt", name: "Portuguese", region: "Global" },
  { code: "pt-BR", name: "Portuguese (Brazil)", region: "Americas" },
  { code: "nl", name: "Dutch", region: "Europe" },
  { code: "pl", name: "Polish", region: "Europe" },
  { code: "cs", name: "Czech", region: "Europe" },
  { code: "sk", name: "Slovak", region: "Europe" },
  { code: "hu", name: "Hungarian", region: "Europe" },
  { code: "ro", name: "Romanian", region: "Europe" },
  { code: "bg", name: "Bulgarian", region: "Europe" },
  { code: "el", name: "Greek", region: "Europe" },
  { code: "sv", name: "Swedish", region: "Europe" },
  { code: "da", name: "Danish", region: "Europe" },
  { code: "fi", name: "Finnish", region: "Europe" },
  { code: "no", name: "Norwegian", region: "Europe" },
  { code: "ru", name: "Russian", region: "Europe/Asia" },
  { code: "uk", name: "Ukrainian", region: "Europe" },
  { code: "zh-CN", name: "Chinese (Simplified)", region: "Asia" },
  { code: "zh-TW", name: "Chinese (Traditional)", region: "Asia" },
  { code: "ja", name: "Japanese", region: "Asia" },
  { code: "ko", name: "Korean", region: "Asia" },
  { code: "th", name: "Thai", region: "Asia" },
  { code: "vi", name: "Vietnamese", region: "Asia" },
  { code: "id", name: "Indonesian", region: "Asia" },
  { code: "ms", name: "Malay", region: "Asia" },
  { code: "hi", name: "Hindi", region: "Asia" },
  { code: "bn", name: "Bengali", region: "Asia" },
  { code: "ta", name: "Tamil", region: "Asia" },
  { code: "te", name: "Telugu", region: "Asia" },
  { code: "mr", name: "Marathi", region: "Asia" },
  { code: "ar", name: "Arabic", region: "Middle East" },
  { code: "he", name: "Hebrew", region: "Middle East" },
  { code: "tr", name: "Turkish", region: "Middle East" },
  { code: "fa", name: "Persian", region: "Middle East" },
  { code: "sw", name: "Swahili", region: "Africa" },
  { code: "af", name: "Afrikaans", region: "Africa" },
  { code: "zu", name: "Zulu", region: "Africa" },
  { code: "xh", name: "Xhosa", region: "Africa" },
  { code: "am", name: "Amharic", region: "Africa" },
  { code: "ha", name: "Hausa", region: "Africa" },
  { code: "yo", name: "Yoruba", region: "Africa" },
  { code: "ig", name: "Igbo", region: "Africa" },
  { code: "tl", name: "Filipino", region: "Asia" },
  { code: "ur", name: "Urdu", region: "Asia" },
  { code: "ca", name: "Catalan", region: "Europe" },
  { code: "eu", name: "Basque", region: "Europe" },
  { code: "gl", name: "Galician", region: "Europe" },
];

const NOTICE_TYPES = [
  { value: "privacy_policy", label: "Privacy Policy", icon: Shield },
  { value: "cookie_notice", label: "Cookie Notice", icon: FileText },
  { value: "terms_of_service", label: "Terms of Service", icon: FileText },
  { value: "data_processing", label: "Data Processing Agreement", icon: FileText },
  { value: "consent_notice", label: "Consent Notice", icon: Bell },
];

export default function PrivacyNoticeManagement() {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNotice, setSelectedNotice] = useState<PrivacyNotice | null>(null);
  const [isAddPropertyOpen, setIsAddPropertyOpen] = useState(false);
  const [newPropertyUrl, setNewPropertyUrl] = useState("");
  const [gpcEnabled, setGpcEnabled] = useState(true);
  const [knownUserEnabled, setKnownUserEnabled] = useState(true);
  const { toast } = useToast();

  const {
    data: notices,
    isLoading: noticesLoading,
    isError: noticesError,
  } = useQuery<PrivacyNotice[]>({
    queryKey: ["/api/privacy-notices"],
  });

  const {
    data: properties,
    isLoading: propertiesLoading,
    isError: propertiesError,
  } = useQuery<PropertyScan[]>({
    queryKey: ["/api/privacy-notices/properties"],
  });

  const { data: knownUsers } = useQuery<KnownUser[]>({
    queryKey: ["/api/privacy-notices/known-users"],
  });

  const { data: gpcStats } = useQuery<{ total: number; honored: number; detected: number }>({
    queryKey: ["/api/privacy-notices/gpc-stats"],
  });

  const scanMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      return apiRequest("POST", `/api/privacy-notices/properties/${propertyId}/scan`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-notices/properties"] });
      toast({
        title: "Scan Initiated",
        description: "Website scan has been started",
      });
    },
  });

  // Auto-draft a first-pass privacy notice via Griot when the org has none.
  // Idempotent on the backend — safe to fire from multiple surfaces.
  const [autoDraftAttempted, setAutoDraftAttempted] = useState(false);
  const autoDraftMutation = useMutation({
    mutationFn: async () => {
      const resp = await apiRequest("POST", "/api/privacy-notices/auto-draft", {});
      return resp.json() as Promise<{ alreadyExists: boolean; notice: PrivacyNotice }>;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-notices"] });
      if (data?.alreadyExists !== true) {
        toast({
          title: "First Notice Drafted",
          description: "Griot generated a starter privacy notice for you to review.",
        });
      }
    },
  });

  useEffect(() => {
    if (
      !noticesLoading &&
      !noticesError &&
      Array.isArray(notices) &&
      notices.length === 0 &&
      !autoDraftAttempted &&
      !autoDraftMutation.isPending
    ) {
      setAutoDraftAttempted(true);
      autoDraftMutation.mutate();
    }
  }, [notices, noticesLoading, noticesError, autoDraftAttempted, autoDraftMutation]);

  const addPropertyMutation = useMutation({
    mutationFn: async (url: string) => {
      return apiRequest("POST", "/api/privacy-notices/properties", { url });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-notices/properties"] });
      setIsAddPropertyOpen(false);
      setNewPropertyUrl("");
      toast({
        title: "Property Added",
        description: "Website has been added and initial scan started.",
      });
    },
  });

  const stats = {
    totalNotices: notices?.length || 0,
    publishedNotices: notices?.filter((n) => n.status === "published").length || 0,
    outdatedNotices: notices?.filter((n) => n.status === "outdated").length || 0,
    reviewNeeded: notices?.filter((n) => n.status === "review_needed").length || 0,
    totalLanguages: new Set(notices?.map((n) => n.language)).size || 0,
    totalViews: notices?.reduce((sum, n) => sum + n.viewCount, 0) || 0,
    propertiesScanned: properties?.length || 0,
    healthyProperties: properties?.filter((p) => p.status === "healthy").length || 0,
  };

  const getStatusBadge = (status: string) => {
    const config: Record<
      string,
      { variant: "default" | "secondary" | "destructive" | "outline"; icon: JSX.Element }
    > = {
      published: { variant: "default", icon: <CheckCircle className="h-3 w-3" /> },
      draft: { variant: "secondary", icon: <Clock className="h-3 w-3" /> },
      outdated: { variant: "destructive", icon: <AlertTriangle className="h-3 w-3" /> },
      review_needed: { variant: "outline", icon: <Eye className="h-3 w-3" /> },
    };
    const { variant, icon } = config[status] || config.draft;
    return (
      <Badge variant={variant} className="gap-1 capitalize">
        {" "}
        {icon}
        {status.replace("_", " ")}
      </Badge>
    );
  };

  const getPropertyStatusBadge = (status: string) => {
    const config: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
      healthy: {
        bg: "bg-green-500/10",
        text: "text-green-700 dark:text-green-400",
        icon: <CheckCircle className="h-3 w-3" />,
      },
      warning: {
        bg: "bg-yellow-500/10",
        text: "text-yellow-700 dark:text-yellow-400",
        icon: <AlertTriangle className="h-3 w-3" />,
      },
      critical: {
        bg: "bg-red-500/10",
        text: "text-red-700 dark:text-red-400",
        icon: <AlertTriangle className="h-3 w-3" />,
      },
    };
    const { bg, text, icon } = config[status] || config.warning;
    return (
      <Badge variant="outline" className={`${bg} ${text} gap-1 capitalize`}>
        {" "}
        {icon}
        {status}
      </Badge>
    );
  };

  const filteredNotices = notices?.filter(
    (n) =>
      n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.language.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (noticesLoading || propertiesLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-10 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Privacy Notice Management</h1>{" "}
          <p className="text-muted-foreground mt-1">
            Manage, publish, and monitor privacy notices
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Button
            variant="outline"
            data-testid="button-export-notices"
            onClick={() => {
              if (notices) {
                const blob = new Blob([JSON.stringify(notices, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "privacy_notices_export.json";
                a.click();
                URL.revokeObjectURL(url);
              }
            }}
          >
            {" "}
            <Download className="h-4 w-4 mr-2" /> Export All
          </Button>{" "}
          <Button data-testid="button-create-notice" onClick={() => setIsAddPropertyOpen(true)}>
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Create Notice
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                {" "}
                <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-notices">
                  {stats.totalNotices}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Total Notices</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                {" "}
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-published-notices">
                  {stats.publishedNotices}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Published</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-orange-100 dark:bg-orange-900/30">
                {" "}
                <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-outdated-notices">
                  {stats.outdatedNotices}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Outdated</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                {" "}
                <Languages className="h-5 w-5 text-purple-600 dark:text-purple-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-languages">
                  {SUPPORTED_LANGUAGES.length}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Languages</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        {" "}
        <TabsList className="flex-wrap">
          {" "}
          <TabsTrigger value="overview" data-testid="tab-overview">
            {" "}
            <BarChart3 className="h-4 w-4 mr-2" /> Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="notices" data-testid="tab-notices">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Notices
          </TabsTrigger>{" "}
          <TabsTrigger value="scanner" data-testid="tab-scanner">
            {" "}
            <Scan className="h-4 w-4 mr-2" /> Property Scanner
          </TabsTrigger>{" "}
          <TabsTrigger value="gpc" data-testid="tab-gpc">
            {" "}
            <Fingerprint className="h-4 w-4 mr-2" /> GPC Signals
          </TabsTrigger>{" "}
          <TabsTrigger value="known-users" data-testid="tab-known-users">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Known Users
          </TabsTrigger>{" "}
          <TabsTrigger value="languages" data-testid="tab-languages">
            {" "}
            <Globe className="h-4 w-4 mr-2" /> Languages
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="overview" className="space-y-6">
          {" "}
          <div className="grid gap-6 lg:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <TrendingUp className="h-5 w-5" /> Notice Health Overview
                </CardTitle>{" "}
                <CardDescription>Current status of all privacy notices</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm">Published & Current</span>{" "}
                    <span className="text-sm font-medium">{stats.publishedNotices}</span>{" "}
                  </div>{" "}
                  <Progress
                    value={(stats.publishedNotices / Math.max(stats.totalNotices, 1)) * 100}
                    className="h-2"
                  />{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm text-orange-600">Needs Review</span>{" "}
                    <span className="text-sm font-medium">{stats.reviewNeeded}</span>{" "}
                  </div>{" "}
                  <Progress
                    value={(stats.reviewNeeded / Math.max(stats.totalNotices, 1)) * 100}
                    className="h-2 bg-orange-100 [&>div]:bg-orange-500"
                  />{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className="text-sm text-red-600">Outdated</span>{" "}
                    <span className="text-sm font-medium">{stats.outdatedNotices}</span>{" "}
                  </div>{" "}
                  <Progress
                    value={(stats.outdatedNotices / Math.max(stats.totalNotices, 1)) * 100}
                    className="h-2 bg-red-100 [&>div]:bg-red-500"
                  />{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Globe className="h-5 w-5" /> Property Health
                </CardTitle>{" "}
                <CardDescription>Status of scanned websites and apps</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Monitor className="h-5 w-5 text-muted-foreground" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Properties Monitored</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        {stats.propertiesScanned} total
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Badge variant="outline">{stats.healthyProperties} healthy</Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Eye className="h-5 w-5 text-muted-foreground" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Total Notice Views</p>{" "}
                      <p className="text-sm text-muted-foreground">Across all properties</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Badge variant="outline">{stats.totalViews.toLocaleString()}</Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Fingerprint className="h-5 w-5 text-muted-foreground" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium">GPC Signals Honored</p>{" "}
                      <p className="text-sm text-muted-foreground">Global Privacy Control</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Badge variant="outline">
                    {gpcStats?.honored || 0} / {gpcStats?.detected || 0}
                  </Badge>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          {stats.outdatedNotices > 0 && (
            <Card className="border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
                  {" "}
                  <AlertTriangle className="h-5 w-5" /> Action Required
                </CardTitle>{" "}
                <CardDescription>
                  The following notices require immediate attention
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-2">
                  {" "}
                  {notices
                    ?.filter((n) => n.status === "outdated" || n.status === "review_needed")
                    .slice(0, 5)
                    .map((notice) => (
                      <div
                        key={notice.id}
                        className="flex items-center justify-between p-3 rounded-md bg-background"
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                          <div>
                            {" "}
                            <p className="font-medium">{notice.name}</p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {" "}
                              Last updated {format(new Date(notice.lastUpdated), "MMM d, yyyy")}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        {getStatusBadge(notice.status)}
                      </div>
                    ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </TabsContent>{" "}
        <TabsContent value="notices" className="space-y-4">
          {" "}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {" "}
            <div className="relative flex-1 max-w-md">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search notices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-notices"
              />{" "}
            </div>{" "}
            <Select defaultValue="all">
              {" "}
              <SelectTrigger className="w-[180px]" data-testid="select-notice-status">
                {" "}
                <SelectValue placeholder="Status" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Statuses</SelectItem>{" "}
                <SelectItem value="published">Published</SelectItem>{" "}
                <SelectItem value="draft">Draft</SelectItem>{" "}
                <SelectItem value="outdated">Outdated</SelectItem>{" "}
                <SelectItem value="review_needed">Review Needed</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Notice</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>Language</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Version</TableHead> <TableHead>Last Updated</TableHead>{" "}
                  <TableHead>Views</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredNotices?.map((notice) => (
                  <TableRow key={notice.id} data-testid={`row-notice-${notice.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="font-medium">{notice.name}</span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="outline" className="capitalize">
                        {" "}
                        {notice.type.replace("_", " ")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="secondary">{notice.language.toUpperCase()}</Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>{getStatusBadge(notice.status)}</TableCell>{" "}
                    <TableCell>v{notice.version}</TableCell>{" "}
                    <TableCell>{format(new Date(notice.lastUpdated), "MMM d, yyyy")}</TableCell>{" "}
                    <TableCell>{notice.viewCount.toLocaleString()}</TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      <div className="flex items-center justify-end gap-1">
                        {" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`button-view-notice-${notice.id}`}
                          aria-label="View details"
                          onClick={() => setSelectedNotice(notice)}
                        >
                          {" "}
                          <Eye className="h-4 w-4" />{" "}
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`button-edit-notice-${notice.id}`}
                          aria-label="Settings"
                          onClick={() => setSelectedNotice(notice)}
                        >
                          {" "}
                          <Settings className="h-4 w-4" />{" "}
                        </Button>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          data-testid={`button-copy-link-${notice.id}`}
                          aria-label="Copy"
                          onClick={() => {
                            navigator.clipboard.writeText(
                              `${window.location.origin}/privacy-notice/${notice.id}`,
                            );
                            toast({
                              title: "Link Copied",
                              description: `Privacy notice link for "${notice.name}"`,
                            });
                          }}
                        >
                          {" "}
                          <Copy className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
                {(!filteredNotices || filteredNotices.length === 0) && (
                  <TableRow>
                    {" "}
                    <TableCell
                      colSpan={8}
                      className="text-center py-8 text-muted-foreground"
                      data-testid="text-empty-notices"
                    >
                      {autoDraftMutation.isPending ? (
                        <span className="inline-flex items-center gap-2">
                          <RefreshCw className="h-4 w-4 animate-spin" /> Generating your first
                          privacy notice with Griot…
                        </span>
                      ) : (
                        "No privacy notices found. Griot will draft your first one automatically."
                      )}
                    </TableCell>{" "}
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="scanner" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Scan className="h-5 w-5" /> Website & App Scanner
                  </CardTitle>{" "}
                  <CardDescription>
                    Automatically detect outdated privacy notices
                  </CardDescription>{" "}
                </div>{" "}
                <Dialog open={isAddPropertyOpen} onOpenChange={setIsAddPropertyOpen}>
                  {" "}
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-property">
                      {" "}
                      <Plus className="h-4 w-4 mr-2" /> Add Property
                    </Button>
                  </DialogTrigger>{" "}
                  <DialogContent>
                    {" "}
                    <DialogHeader>
                      {" "}
                      <DialogTitle>Add Property to Monitor</DialogTitle>{" "}
                      <DialogDescription>
                        {" "}
                        Enter the URL of a website or app to scan for privacy notices
                      </DialogDescription>{" "}
                    </DialogHeader>{" "}
                    <div className="space-y-4">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Property URL</Label>{" "}
                        <Input
                          placeholder="https://example.com"
                          value={newPropertyUrl}
                          onChange={(e) => setNewPropertyUrl(e.target.value)}
                          data-testid="input-property-url"
                        />{" "}
                      </div>{" "}
                      <div className="flex justify-end gap-2">
                        {" "}
                        <Button variant="outline" onClick={() => setIsAddPropertyOpen(false)}>
                          {" "}
                          Cancel
                        </Button>{" "}
                        <Button
                          onClick={() => addPropertyMutation.mutate(newPropertyUrl)}
                          disabled={!newPropertyUrl || addPropertyMutation.isPending}
                          data-testid="button-submit-property"
                        >
                          {" "}
                          {addPropertyMutation.isPending ? "Adding..." : "Add & Scan"}
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </DialogContent>{" "}
                </Dialog>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-4">
                {" "}
                {properties?.map((property) => (
                  <div
                    key={property.id}
                    className="flex items-center justify-between p-4 rounded-md border"
                    data-testid={`property-${property.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      {property.type === "website" ? (
                        <Monitor className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <Smartphone className="h-5 w-5 text-muted-foreground" />
                      )}
                      <div>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <p className="font-medium">{property.url}</p>{" "}
                          <a href={property.url} target="_blank" rel="noopener noreferrer">
                            {" "}
                            <ExternalLink className="h-3 w-3 text-muted-foreground" />{" "}
                          </a>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          Last scanned:{" "}
                          {format(new Date(property.lastScanned), "MMM d, yyyy 'at' h:mm a")}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="text-right">
                        {" "}
                        <p className="text-sm">{property.noticesFound} notices found</p>{" "}
                        {property.outdatedNotices > 0 && (
                          <p className="text-sm text-orange-600">
                            {property.outdatedNotices} outdated
                          </p>
                        )}
                      </div>{" "}
                      {getPropertyStatusBadge(property.status)}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => scanMutation.mutate(property.id)}
                        disabled={scanMutation.isPending}
                        data-testid={`button-rescan-${property.id}`}
                      >
                        {" "}
                        <RefreshCw
                          className={`h-4 w-4 ${scanMutation.isPending ? "animate-spin" : ""}`}
                        />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </div>
                ))}
                {(!properties || properties.length === 0) && (
                  <div className="text-center py-12 text-muted-foreground">
                    {" "}
                    <Scan className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                    <p className="font-medium">No properties configured</p>{" "}
                    <p className="text-sm">
                      Add a website or app to start scanning for privacy notices
                    </p>{" "}
                  </div>
                )}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="gpc" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Fingerprint className="h-5 w-5" /> Global Privacy Control (GPC)
                  </CardTitle>{" "}
                  <CardDescription>Automatically detect and honor GPC signals</CardDescription>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Label htmlFor="gpc-toggle">GPC Honoring</Label>{" "}
                  <Switch
                    id="gpc-toggle"
                    checked={gpcEnabled}
                    onCheckedChange={setGpcEnabled}
                    data-testid="switch-gpc-enabled"
                  />{" "}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <div className="grid gap-4 md:grid-cols-3">
                {" "}
                <div className="p-4 rounded-md bg-muted/50 text-center">
                  {" "}
                  <p className="text-3xl font-bold text-blue-600">{gpcStats?.detected || 0}</p>{" "}
                  <p className="text-sm text-muted-foreground">Signals Detected</p>{" "}
                </div>{" "}
                <div className="p-4 rounded-md bg-muted/50 text-center">
                  {" "}
                  <p className="text-3xl font-bold text-green-600">{gpcStats?.honored || 0}</p>{" "}
                  <p className="text-sm text-muted-foreground">Signals Honored</p>{" "}
                </div>{" "}
                <div className="p-4 rounded-md bg-muted/50 text-center">
                  {" "}
                  <p className="text-3xl font-bold text-purple-600">
                    {" "}
                    {gpcStats?.detected
                      ? Math.round((gpcStats.honored / gpcStats.detected) * 100)
                      : 100}
                    %
                  </p>{" "}
                  <p className="text-sm text-muted-foreground">Honor Rate</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="font-medium">How GPC Detection Works</h4>{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                      {" "}
                      <Zap className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Auto-Detection</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Automatically detects GPC signals from browser
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                      {" "}
                      <Shield className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Automatic Opt-Out</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Treats GPC signal as valid opt-out of
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                      {" "}
                      <Link2 className="h-4 w-4 text-purple-600 dark:text-purple-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Cross-Site Sync</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        GPC preference is respected across all your
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-orange-100 dark:bg-orange-900/30">
                      {" "}
                      <Bell className="h-4 w-4 text-orange-600 dark:text-orange-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Audit Trail</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Full logging of GPC signal detection
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="known-users" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Users className="h-5 w-5" /> Known User Consent Persistence
                  </CardTitle>{" "}
                  <CardDescription>
                    Remember consent preferences across devices
                  </CardDescription>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Label htmlFor="known-user-toggle">Known User Tracking</Label>{" "}
                  <Switch
                    id="known-user-toggle"
                    checked={knownUserEnabled}
                    onCheckedChange={setKnownUserEnabled}
                    data-testid="switch-known-user-enabled"
                  />{" "}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <div className="grid gap-4 md:grid-cols-4">
                {" "}
                <div className="p-4 rounded-md bg-muted/50 text-center">
                  {" "}
                  <p className="text-3xl font-bold">{knownUsers?.length || 0}</p>{" "}
                  <p className="text-sm text-muted-foreground">Known Users</p>{" "}
                </div>{" "}
                <div className="p-4 rounded-md bg-muted/50 text-center">
                  {" "}
                  <p className="text-3xl font-bold">
                    {" "}
                    {knownUsers?.reduce((sum, u) => sum + u.devices, 0) || 0}
                  </p>{" "}
                  <p className="text-sm text-muted-foreground">Total Devices</p>{" "}
                </div>{" "}
                <div className="p-4 rounded-md bg-muted/50 text-center">
                  {" "}
                  <p className="text-3xl font-bold">
                    {" "}
                    {new Set(knownUsers?.map((u) => u.region)).size || 0}
                  </p>{" "}
                  <p className="text-sm text-muted-foreground">Regions</p>{" "}
                </div>{" "}
                <div className="p-4 rounded-md bg-muted/50 text-center">
                  {" "}
                  <p className="text-3xl font-bold">100%</p>{" "}
                  <p className="text-sm text-muted-foreground">Sync Rate</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-4">
                {" "}
                <h4 className="font-medium">How Known User Tracking Works</h4>{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                      {" "}
                      <Fingerprint className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">User Identification</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Links consent preferences to authenticated users
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                      {" "}
                      <Link2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Cross-Device Sync</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Consent choices persist across browsers, devices
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                      {" "}
                      <MapPin className="h-4 w-4 text-purple-600 dark:text-purple-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Regional Compliance</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Applies region-specific consent requirements automatically
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="p-2 rounded-md bg-orange-100 dark:bg-orange-900/30">
                      {" "}
                      <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Preference History</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Complete audit trail of consent changes
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              {knownUsers && knownUsers.length > 0 && (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>User ID</TableHead> <TableHead>Region</TableHead>{" "}
                      <TableHead>Devices</TableHead> <TableHead>Last Updated</TableHead>{" "}
                      <TableHead>Preferences</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {knownUsers.slice(0, 5).map((user) => (
                      <TableRow key={user.id}>
                        {" "}
                        <TableCell className="font-mono text-sm">{user.identifier}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">{user.region}</Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>{user.devices}</TableCell>{" "}
                        <TableCell>{format(new Date(user.lastUpdated), "MMM d, yyyy")}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-1">
                            {" "}
                            {Object.entries(user.consentPreferences).map(([key, value]) => (
                              <Badge
                                key={key}
                                variant={value ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {" "}
                                {key}
                              </Badge>
                            ))}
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
        <TabsContent value="languages" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Globe className="h-5 w-5" /> Supported Languages ({SUPPORTED_LANGUAGES.length})
              </CardTitle>{" "}
              <CardDescription>Privacy notices can be published in any of</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-4">
                {" "}
                {[
                  "Global",
                  "Europe",
                  "Asia",
                  "Americas",
                  "Middle East",
                  "Africa",
                  "Europe/Asia",
                ].map((region) => {
                  const regionLanguages = SUPPORTED_LANGUAGES.filter((l) => l.region === region);
                  if (regionLanguages.length === 0) return null;
                  return (
                    <div key={region}>
                      {" "}
                      <h4 className="font-medium mb-3">{region}</h4>{" "}
                      <div className="flex flex-wrap gap-2">
                        {" "}
                        {regionLanguages.map((lang) => (
                          <Badge
                            key={lang.code}
                            variant="outline"
                            className="hover-elevate"
                            data-testid={`badge-lang-${lang.code}`}
                          >
                            {" "}
                            <span className="font-mono text-xs mr-1">
                              {lang.code.toUpperCase()}
                            </span>{" "}
                            {lang.name}
                          </Badge>
                        ))}
                      </div>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Auto-Detection Features</CardTitle>{" "}
              <CardDescription>Automatic language selection based on user</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-4 md:grid-cols-3">
                {" "}
                <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                  {" "}
                  <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                    {" "}
                    <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Browser Language</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Detects Accept-Language header
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                  {" "}
                  <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                    {" "}
                    <MapPin className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Geo-Location</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Falls back to IP-based region detection
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
                  {" "}
                  <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                    {" "}
                    <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="font-medium">User Preference</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Remembers language selection
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
