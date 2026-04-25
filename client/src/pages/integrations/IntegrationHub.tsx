import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Plug,
  Blocks,
  Shield,
  Cloud,
  Users,
  MessageSquare,
  DollarSign,
  BarChart3,
  FileText,
  Brain,
  ArrowRight,
  CheckCircle2,
  Settings2,
  ExternalLink,
  Sparkles,
  Ticket,
  Info,
  RefreshCw,
  Trash2,
  Loader2,
  Settings,
  XCircle,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import {
  SiEthereum,
  SiPolygon,
  SiSolana,
  SiBitcoin,
  SiAmazon,
  SiGooglecloud,
  SiSlack,
  SiJira,
  SiOkta,
  SiOpenai,
  SiStripe,
  SiSnowflake,
  SiNotion,
  SiGithub,
} from "react-icons/si";
import { IntegrationConnectDialog } from "@/components/integrations/IntegrationConnectDialog";
import type { Integration } from "@shared/schema";

interface Connector {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  description: string;
  status: "available" | "beta" | "planned";
  tier: string;
  features: string[];
  logo_type?: string;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

interface ConnectorsResponse {
  connectors: Connector[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface CategoriesResponse {
  categories: Category[];
  totalConnectors: number;
}

const categoryIcons: Record<string, React.ReactNode> = {
  cloud_infrastructure: <Cloud className="h-5 w-5" />,
  security_compliance: <Shield className="h-5 w-5" />,
  blockchain_web3: <Blocks className="h-5 w-5" />,
  communication: <MessageSquare className="h-5 w-5" />,
  data_analytics: <BarChart3 className="h-5 w-5" />,
  document_storage: <FileText className="h-5 w-5" />,
  financial_payments: <DollarSign className="h-5 w-5" />,
  hr_identity: <Users className="h-5 w-5" />,
  ai_ml: <Brain className="h-5 w-5" />,
  practice_management: <Users className="h-5 w-5" />,
};

const logoIcons: Record<string, React.ReactNode> = {
  SiEthereum: <SiEthereum className="h-6 w-6" />,
  SiPolygon: <SiPolygon className="h-6 w-6" />,
  SiSolana: <SiSolana className="h-6 w-6" />,
  SiBitcoin: <SiBitcoin className="h-6 w-6" />,
  SiAmazon: <SiAmazon className="h-6 w-6" />,
  SiGooglecloud: <SiGooglecloud className="h-6 w-6" />,
  SiMicrosoftazure: <Cloud className="h-6 w-6" />,
  SiSlack: <SiSlack className="h-6 w-6" />,
  SiJira: <SiJira className="h-6 w-6" />,
  SiOkta: <SiOkta className="h-6 w-6" />,
  SiOpenai: <SiOpenai className="h-6 w-6" />,
  SiStripe: <SiStripe className="h-6 w-6" />,
  SiSnowflake: <SiSnowflake className="h-6 w-6" />,
  SiNotion: <SiNotion className="h-6 w-6" />,
  SiGithub: <SiGithub className="h-6 w-6" />,
};

function StatusBadge({ status }: { status: Connector["status"] }) {
  switch (status) {
    case "available":
      return (
        <Badge
          variant="default"
          className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
        >
          {" "}
          Available
        </Badge>
      );
    case "beta":
      return (
        <Badge
          variant="secondary"
          className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
        >
          {" "}
          Beta
        </Badge>
      );
    case "planned":
      return (
        <Badge
          variant="secondary"
          className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
        >
          {" "}
          Planned
        </Badge>
      );
  }
}

function TierBadge({ tier }: { tier: string }) {
  const tierColors: Record<string, string> = {
    essentials: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20",
    starter: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    professional: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    enterprise: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    enterprise_plus: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  };

  const tierLabels: Record<string, string> = {
    essentials: "Essentials",
    starter: "Starter",
    professional: "Professional",
    enterprise: "Enterprise",
    enterprise_plus: "Enterprise+",
  };

  return (
    <Badge variant="outline" className={tierColors[tier] || ""}>
      {" "}
      {tierLabels[tier] || tier}
    </Badge>
  );
}

function ConnectorCard({
  connector,
  integrations,
}: {
  connector: Connector;
  integrations?: Integration[];
}) {
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);
  const logo = connector.logo_type && logoIcons[connector.logo_type];
  const existingIntegration = integrations?.find((i) => (i as any).connectorId === connector.id);
  const isConnected = existingIntegration?.status === "connected";

  return (
    <>
      {" "}
      <Card className="hover-elevate group" data-testid={`card-connector-${connector.id}`}>
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <div className="flex items-start justify-between gap-2">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                {" "}
                {logo || <Plug className="h-5 w-5 text-muted-foreground" />}
              </div>{" "}
              <div className="space-y-1">
                {" "}
                <CardTitle
                  className="text-sm font-medium"
                  data-testid={`text-connector-name-${connector.id}`}
                >
                  {" "}
                  {connector.name}
                </CardTitle>{" "}
                {connector.subcategory && (
                  <p className="text-xs text-muted-foreground">{connector.subcategory}</p>
                )}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-1">
              {" "}
              {isConnected && (
                <Badge
                  variant="default"
                  className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
                  data-testid={`badge-connected-${connector.id}`}
                >
                  {" "}
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Connected
                </Badge>
              )}
              <StatusBadge status={connector.status} />{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-3">
          {" "}
          <CardDescription
            className="text-xs line-clamp-2"
            data-testid={`text-connector-description-${connector.id}`}
          >
            {" "}
            {connector.description}
          </CardDescription>{" "}
          <div className="flex flex-wrap gap-1">
            {" "}
            {connector.features.slice(0, 3).map((feature, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {" "}
                {feature}
              </Badge>
            ))}
          </div>{" "}
          <div className="flex items-center justify-between pt-2">
            {" "}
            <TierBadge tier={connector.tier} />{" "}
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {" "}
              {existingIntegration ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setConnectDialogOpen(true)}
                  data-testid={`button-configure-${connector.id}`}
                >
                  {" "}
                  <Settings2 className="h-3 w-3 mr-1" /> Configure
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setConnectDialogOpen(true)}
                  data-testid={`button-connect-${connector.id}`}
                >
                  {" "}
                  Connect
                  <ArrowRight className="h-3 w-3 ml-1" />{" "}
                </Button>
              )}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <IntegrationConnectDialog
        connector={connector}
        open={connectDialogOpen}
        onOpenChange={setConnectDialogOpen}
        existingIntegration={existingIntegration}
      />{" "}
    </>
  );
}

function CategoryCard({
  category,
  onClick,
  isActive,
}: {
  category: Category;
  onClick: () => void;
  isActive: boolean;
}) {
  const icon = categoryIcons[category.id] || <Plug className="h-5 w-5" />;

  return (
    <Card
      className={`cursor-pointer hover-elevate ${isActive ? "ring-2 ring-primary" : ""}`}
      onClick={onClick}
      data-testid={`card-category-${category.id}`}
    >
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            {" "}
            {icon}
          </div>{" "}
          <div className="flex-1">
            {" "}
            <p className="font-medium text-sm">{category.name}</p>{" "}
            <p className="text-xs text-muted-foreground">{category.count} integrations</p>{" "}
          </div>{" "}
          <CheckCircle2
            className={`h-4 w-4 ${isActive ? "text-primary" : "text-muted-foreground/30"}`}
          />{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function CatalogTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");

  const { data: integrationsData } = useQuery<Integration[]>({
    queryKey: ["/api/integrations"],
  });

  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery<CategoriesResponse>({
    queryKey: ["/api/integrations/hub/categories"],
  });

  const {
    data: connectorsData,
    isLoading: connectorsLoading,
    isError: connectorsError,
  } = useQuery<ConnectorsResponse>({
    queryKey: [
      "/api/integrations/hub/connectors",
      {
        category: activeCategory,
        search: searchQuery,
        status: statusFilter !== "all" ? statusFilter : undefined,
        tier: tierFilter !== "all" ? tierFilter : undefined,
        limit: 200,
      },
    ],
  });

  const filteredConnectors = useMemo(() => {
    if (!connectorsData?.connectors) return [];

    let result = connectorsData.connectors;

    if (activeCategory) {
      result = result.filter((c) => c.category === activeCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.subcategory?.toLowerCase().includes(query),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((c) => c.status === statusFilter);
    }

    if (tierFilter !== "all") {
      result = result.filter((c) => c.tier === tierFilter);
    }

    return result;
  }, [connectorsData, activeCategory, searchQuery, statusFilter, tierFilter]);

  const totalConnectors = categoriesData?.totalConnectors || 0;
  const availableCount =
    connectorsData?.connectors.filter((c) => c.status === "available").length || 0;
  const betaCount = connectorsData?.connectors.filter((c) => c.status === "beta").length || 0;

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Integrations</CardTitle>{" "}
            <Blocks className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-count">
              {totalConnectors}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Available connectors</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Available</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-green-600"
              data-testid="text-catalog-available-count"
            >
              {availableCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Ready to connect</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Beta</CardTitle>{" "}
            <Sparkles className="h-4 w-4 text-purple-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-purple-600" data-testid="text-beta-count">
              {betaCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Early access</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Categories</CardTitle>{" "}
            <Shield className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-categories-count">
              {" "}
              {categoriesData?.categories.length || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Integration types</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="catalog-list" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="catalog-list" data-testid="tab-catalog-list">
            {" "}
            Connector Catalog
          </TabsTrigger>{" "}
          <TabsTrigger value="categories" data-testid="tab-categories">
            {" "}
            By Category
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="catalog-list" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                {" "}
                <div>
                  {" "}
                  <CardTitle>All Connectors</CardTitle>{" "}
                  <CardDescription>
                    {" "}
                    Browse and configure {filteredConnectors.length} available integrations
                  </CardDescription>{" "}
                </div>{" "}
                <div className="flex flex-wrap gap-2 items-center">
                  {" "}
                  <div className="relative">
                    {" "}
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                    <Input
                      placeholder="Search integrations..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 w-64"
                      data-testid="input-search"
                    />{" "}
                  </div>{" "}
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    {" "}
                    <SelectTrigger className="w-32" data-testid="select-status">
                      {" "}
                      <SelectValue placeholder="Status" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="all">All Status</SelectItem>{" "}
                      <SelectItem value="available">Available</SelectItem>{" "}
                      <SelectItem value="beta">Beta</SelectItem>{" "}
                      <SelectItem value="planned">Planned</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <Select value={tierFilter} onValueChange={setTierFilter}>
                    {" "}
                    <SelectTrigger className="w-36" data-testid="select-tier">
                      {" "}
                      <SelectValue placeholder="Tier" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="all">All Tiers</SelectItem>{" "}
                      <SelectItem value="essentials">Essentials</SelectItem>{" "}
                      <SelectItem value="starter">Starter</SelectItem>{" "}
                      <SelectItem value="professional">Professional</SelectItem>{" "}
                      <SelectItem value="enterprise">Enterprise</SelectItem>{" "}
                      <SelectItem value="enterprise_plus">Enterprise+</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  {activeCategory && (
                    <Button variant="ghost" size="sm" onClick={() => setActiveCategory(null)}>
                      {" "}
                      Clear Filter
                    </Button>
                  )}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {connectorsLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {" "}
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <Skeleton key={i} className="h-48" />
                  ))}
                </div>
              ) : filteredConnectors.length === 0 ? (
                <div className="text-center py-12">
                  {" "}
                  <Plug className="h-12 w-12 text-muted-foreground mx-auto mb-4" />{" "}
                  <p className="text-muted-foreground">
                    No connectors found matching your criteria.
                  </p>{" "}
                  <Button
                    variant="link"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory(null);
                      setStatusFilter("all");
                      setTierFilter("all");
                    }}
                  >
                    {" "}
                    Clear all filters
                  </Button>{" "}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {" "}
                  {filteredConnectors.map((connector) => (
                    <ConnectorCard
                      key={connector.id}
                      connector={connector}
                      integrations={integrationsData}
                    />
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="categories" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {" "}
            {categoriesLoading
              ? [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <Skeleton key={i} className="h-24" />)
              : categoriesData?.categories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onClick={() => {
                      setActiveCategory(category.id === activeCategory ? null : category.id);
                    }}
                    isActive={activeCategory === category.id}
                  />
                ))}
          </div>{" "}
          {activeCategory && (
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  {categoryIcons[activeCategory]}
                  {categoriesData?.categories.find((c) => c.id === activeCategory)?.name} Connectors
                </CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {filteredConnectors.length} integrations in this category
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {connectorsLoading ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {" "}
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-48" />
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {" "}
                    {filteredConnectors.map((connector) => (
                      <ConnectorCard
                        key={connector.id}
                        connector={connector}
                        integrations={integrationsData}
                      />
                    ))}
                  </div>
                )}
              </CardContent>{" "}
            </Card>
          )}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

function ConnectionStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "connected":
      return (
        <Badge
          variant="default"
          className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
          data-testid="badge-status-connected"
        >
          {" "}
          <CheckCircle2 className="h-3 w-3 mr-1" /> Connected
        </Badge>
      );
    case "error":
      return (
        <Badge
          variant="destructive"
          className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
          data-testid="badge-status-error"
        >
          {" "}
          <XCircle className="h-3 w-3 mr-1" /> Error
        </Badge>
      );
    case "pending":
      return (
        <Badge
          variant="secondary"
          className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
          data-testid="badge-status-pending"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Pending
        </Badge>
      );
    default:
      return (
        <Badge
          variant="secondary"
          className="bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20"
          data-testid="badge-status-disconnected"
        >
          {" "}
          <Plug className="h-3 w-3 mr-1" /> Disconnected
        </Badge>
      );
  }
}

function ConnectedIntegrationRow({
  integration,
  connector,
  onConfigure,
}: {
  integration: Integration;
  connector?: Connector;
  onConfigure: (integration: Integration) => void;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const logo = connector?.logo_type && logoIcons[connector.logo_type];

  const testMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/integrations/${integration.id}/test`, { method: "POST" });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      if (data?.success) {
        toast({
          title: "Connection verified",
          description: `${integration.name}is working correctly`,
        });
      } else {
        toast({
          title: "Test failed",
          description: data?.message || "Could not verify connection.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Test error",
        description: "Failed to test the connection.",
        variant: "destructive",
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/integrations/${integration.id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({ title: "Integration disconnected", description: `${integration.name}removed` });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to disconnect integration.",
        variant: "destructive",
      });
    },
  });

  return (
    <Card data-testid={`card-connected-integration-${integration.id}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-start justify-between gap-4">
          {" "}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {" "}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted">
              {" "}
              {logo || <Plug className="h-5 w-5 text-muted-foreground" />}
            </div>{" "}
            <div className="min-w-0 flex-1 space-y-1">
              {" "}
              <div className="flex items-center gap-2 flex-wrap">
                {" "}
                <p
                  className="font-medium text-sm"
                  data-testid={`text-integration-name-${integration.id}`}
                >
                  {" "}
                  {integration.name}
                </p>{" "}
                <ConnectionStatusBadge status={integration.status || "disconnected"} />{" "}
                {(integration as any).category && (
                  <Badge
                    variant="outline"
                    className="text-xs"
                    data-testid={`badge-category-${integration.id}`}
                  >
                    {" "}
                    {((integration as any).category as string).replace(/_/g, " ")}
                  </Badge>
                )}
              </div>{" "}
              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                {" "}
                {integration.lastSync && (
                  <span
                    className="flex items-center gap-1"
                    data-testid={`text-last-sync-${integration.id}`}
                  >
                    {" "}
                    <Clock className="h-3 w-3" /> Synced{" "}
                    {formatDistanceToNow(new Date(integration.lastSync), { addSuffix: true })}
                  </span>
                )}
                {integration.createdAt && (
                  <span data-testid={`text-created-${integration.id}`}>
                    {" "}
                    Added{" "}
                    {formatDistanceToNow(new Date(integration.createdAt), { addSuffix: true })}
                  </span>
                )}
              </div>{" "}
              {integration.errorMessage && (
                <p
                  className="text-xs text-destructive flex items-center gap-1"
                  data-testid={`text-error-${integration.id}`}
                >
                  {" "}
                  <AlertTriangle className="h-3 w-3 shrink-0" /> {integration.errorMessage}
                </p>
              )}
            </div>{" "}
          </div>{" "}
          <div className="flex items-center gap-1 shrink-0">
            {" "}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => testMutation.mutate()}
              disabled={testMutation.isPending}
              data-testid={`button-test-${integration.id}`}
            >
              {" "}
              {testMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              <span className="ml-1 hidden sm:inline">Test</span>{" "}
            </Button>{" "}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onConfigure(integration)}
              data-testid={`button-configure-connected-${integration.id}`}
            >
              {" "}
              <Settings className="h-4 w-4" />{" "}
              <span className="ml-1 hidden sm:inline">Configure</span>{" "}
            </Button>{" "}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => disconnectMutation.mutate()}
              disabled={disconnectMutation.isPending}
              className="text-destructive hover:text-destructive"
              data-testid={`button-disconnect-${integration.id}`}
            >
              {" "}
              {disconnectMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              <span className="ml-1 hidden sm:inline">Disconnect</span>{" "}
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function ConnectedTab() {
  const {
    data: integrations,
    isLoading,
    isError,
  } = useQuery<Integration[]>({
    queryKey: ["/api/integrations"],
  });

  const { data: connectorsData } = useQuery<ConnectorsResponse>({
    queryKey: ["/api/integrations/hub/connectors", { limit: 200 }],
  });

  const [configuringIntegration, setConfiguringIntegration] = useState<Integration | null>(null);

  const connectedCount = integrations?.filter((i) => i.status === "connected").length || 0;
  const errorCount = integrations?.filter((i) => i.status === "error").length || 0;
  const totalConfigured = integrations?.length || 0;

  const connectorMap = useMemo(() => {
    const map = new Map<string, Connector>();
    if (connectorsData?.connectors) {
      for (const c of connectorsData.connectors) {
        map.set(c.id, c);
      }
    }
    return map;
  }, [connectorsData]);

  const groupedIntegrations = useMemo(() => {
    if (!integrations?.length) return new Map<string, Integration[]>();
    const groups = new Map<string, Integration[]>();
    for (const integration of integrations) {
      const category = (integration as any).category || "other";
      const existing = groups.get(category) || [];
      existing.push(integration);
      groups.set(category, existing);
    }
    return groups;
  }, [integrations]);

  const configureConnector = useMemo(() => {
    if (!configuringIntegration) return null;
    const connId = (configuringIntegration as any).connectorId;
    if (connId && connectorMap.has(connId)) {
      return connectorMap.get(connId)!;
    }
    return {
      id: connId || configuringIntegration.type,
      name: configuringIntegration.name,
      category: (configuringIntegration as any).category || "other",
      description: `Configure${configuringIntegration.name}`,
      status: "available" as const,
      tier: "essentials",
      features: [],
    };
  }, [configuringIntegration, connectorMap]);

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Connected</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-600" data-testid="text-connected-count">
              {connectedCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Active integrations</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Configured</CardTitle>{" "}
            <Settings2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-configured-count">
              {totalConfigured}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Total integrations set up</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Errors</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-destructive" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-destructive" data-testid="text-error-count">
              {errorCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Need attention</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {isLoading ? (
        <div className="space-y-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : !integrations?.length ? (
        <Card>
          {" "}
          <CardContent className="py-12">
            {" "}
            <div className="text-center">
              {" "}
              <Plug className="h-12 w-12 text-muted-foreground mx-auto mb-4" />{" "}
              <h3 className="text-lg font-medium mb-2" data-testid="text-empty-title">
                No integrations connected
              </h3>{" "}
              <p className="text-muted-foreground mb-4" data-testid="text-empty-description">
                Browse the Catalog tab to discover
              </p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-6">
          {" "}
          {Array.from(groupedIntegrations.entries()).map(([category, items]) => (
            <div key={category} className="space-y-3">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                {categoryIcons[category] || <Plug className="h-5 w-5 text-muted-foreground" />}
                <h3
                  className="font-medium text-sm capitalize"
                  data-testid={`text-group-${category}`}
                >
                  {" "}
                  {category.replace(/_/g, " ")}
                </h3>{" "}
                <Badge variant="secondary" className="text-xs">
                  {items.length}
                </Badge>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {items.map((integration) => (
                  <ConnectedIntegrationRow
                    key={integration.id}
                    integration={integration}
                    connector={connectorMap.get((integration as any).connectorId || "")}
                    onConfigure={setConfiguringIntegration}
                  />
                ))}
              </div>{" "}
            </div>
          ))}
        </div>
      )}
      {configureConnector && configuringIntegration && (
        <IntegrationConnectDialog
          connector={configureConnector}
          open={!!configuringIntegration}
          onOpenChange={(open) => {
            if (!open) setConfiguringIntegration(null);
          }}
          existingIntegration={configuringIntegration}
        />
      )}
    </div>
  );
}

export default function IntegrationHub() {
  const { toast } = useToast();
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-start justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            {" "}
            <Blocks className="h-8 w-8 text-primary" /> Integrations
          </h1>{" "}
          <p className="text-muted-foreground mt-1">Browse the connector catalog or manage</p>{" "}
        </div>{" "}
        <Button
          variant="outline"
          data-testid="button-view-docs"
          onClick={() =>
            toast({
              title: "API Documentation",
              description: "Integration API documentation is being finalized",
            })
          }
        >
          {" "}
          <ExternalLink className="h-4 w-4 mr-2" /> API Docs
        </Button>{" "}
      </div>{" "}
      <Tabs defaultValue="catalog" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="catalog" data-testid="tab-catalog">
            {" "}
            Catalog
          </TabsTrigger>{" "}
          <TabsTrigger value="connected" data-testid="tab-connected">
            {" "}
            Connected
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="catalog">
          {" "}
          <CatalogTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="connected">
          {" "}
          <ConnectedTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
