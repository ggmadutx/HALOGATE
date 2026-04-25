/**
 * Halogate Admin Framework Management Page
 *
 * Dedicated page for managing compliance frameworks including:
 * - SOX 404, FedRAMP (Low/Moderate/High), CMMC (Levels 1-3)
 * - TISAX, HITRUST, NERC CIP, and other frameworks
 */

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Layers,
  RotateCw,
  FileCheck,
  FileX,
  FileSearch,
  ArrowLeft,
  Eye,
  RefreshCw,
  Settings,
  AlertTriangle,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useFrameworks,
  useFrameworkDetails,
  useReseedFramework,
  useSyncAllFrameworks,
  type FrameworkSummary,
} from "@/hooks/useAdminOperations";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

function FrameworkStatusBadge({ status }: { status: FrameworkSummary["status"] }) {
  const config = {
    gap_analysis: {
      label: "Gap Analysis",
      className: "bg-blue-500/10 text-blue-600 border-blue-500/30",
      icon: FileSearch,
    },
    implementation: {
      label: "In Progress",
      className: "bg-amber-500/10 text-amber-600 border-amber-500/30",
      icon: FileX,
    },
    certified: {
      label: "Certified",
      className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
      icon: FileCheck,
    },
  };

  const { label, className, icon: Icon } = config[status];

  return (
    <Badge variant="outline" className={cn("gap-1", className)}>
      {" "}
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  );
}

function FrameworkCard({
  framework,
  onReseed,
  onViewDetails,
  isReseeding,
}: {
  framework: FrameworkSummary;
  onReseed: (id: string) => void;
  onViewDetails: (id: string) => void;
  isReseeding: boolean;
}) {
  return (
    <Card className="border-slate-200/60" data-testid={`card-framework-${framework.id}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-start justify-between gap-3">
          {" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {" "}
              <p className="font-semibold">{framework.name}</p>{" "}
              <Badge variant="outline" className="text-[10px]">
                {" "}
                v{framework.version}
              </Badge>{" "}
              <FrameworkStatusBadge status={framework.status} />{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
              {" "}
              {framework.description}
            </p>{" "}
            <div className="grid grid-cols-3 gap-2 text-center">
              {" "}
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-800">
                {" "}
                <p className="text-lg font-bold">{framework.controlCount}</p>{" "}
                <p className="text-[10px] text-muted-foreground">Controls</p>{" "}
              </div>{" "}
              <div className="p-2 rounded bg-emerald-50 dark:bg-emerald-900/20">
                {" "}
                <p className="text-lg font-bold text-emerald-600">
                  {framework.implementedCount}
                </p>{" "}
                <p className="text-[10px] text-muted-foreground">Implemented</p>{" "}
              </div>{" "}
              <div className="p-2 rounded bg-amber-50 dark:bg-amber-900/20">
                {" "}
                <p className="text-lg font-bold text-amber-600">{framework.inProgressCount}</p>{" "}
                <p className="text-[10px] text-muted-foreground">In Progress</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="mt-3">
              {" "}
              <div className="flex items-center justify-between text-xs mb-1">
                {" "}
                <span className="text-muted-foreground">Compliance</span>{" "}
                <span className="font-medium">{framework.compliancePercentage}%</span>{" "}
              </div>{" "}
              <Progress value={framework.compliancePercentage} className="h-1.5" />{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex flex-col gap-1">
            {" "}
            <Button
              variant="outline"
              size="icon"
              onClick={() => onViewDetails(framework.id)}
              data-testid={`button-view-${framework.id}`}
            >
              {" "}
              <Eye className="h-4 w-4" />{" "}
            </Button>{" "}
            <Button
              variant="outline"
              size="icon"
              onClick={() => onReseed(framework.id)}
              disabled={isReseeding}
              data-testid={`button-reseed-${framework.id}`}
            >
              {" "}
              <RotateCw className={cn("h-4 w-4", isReseeding && "animate-spin")} />{" "}
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="mt-3 pt-3 border-t text-[10px] text-muted-foreground flex items-center justify-between flex-wrap gap-1">
          {" "}
          <span>Seeded: {new Date(framework.seededAt).toLocaleDateString()}</span>{" "}
          <span>Updated: {new Date(framework.lastUpdated).toLocaleDateString()}</span>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function ControlStatusBadge({ status }: { status: string | null }) {
  const statusConfig: Record<string, { label: string; className: string }> = {
    implemented: {
      label: "Implemented",
      className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    },
    in_progress: {
      label: "In Progress",
      className: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    },
    not_started: {
      label: "Not Started",
      className: "bg-slate-500/10 text-slate-600 border-slate-500/30",
    },
  };

  const config = statusConfig[status || "not_started"] || statusConfig.not_started;

  return (
    <Badge variant="outline" className={cn("text-[10px]", config.className)}>
      {" "}
      {config.label}
    </Badge>
  );
}

export default function FrameworkManagement() {
  const {
    data: frameworksData,
    isLoading,
    isError: frameworksError,
    refetch,
    isRefetching,
  } = useFrameworks();
  const reseedMutation = useReseedFramework();
  const syncAllMutation = useSyncAllFrameworks();
  const { toast } = useToast();
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string | null>(null);
  const { data: frameworkDetails, isLoading: isLoadingDetails } =
    useFrameworkDetails(selectedFrameworkId);

  // Filter state — surfaces the new jurisdiction + category fields.
  const [searchQuery, setSearchQuery] = useState("");
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const allFrameworks = frameworksData?.frameworks ?? [];

  const jurisdictionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const f of allFrameworks) if (f.jurisdiction) set.add(f.jurisdiction);
    return Array.from(set).sort();
  }, [allFrameworks]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    for (const f of allFrameworks) if (f.category) set.add(f.category);
    return Array.from(set).sort();
  }, [allFrameworks]);

  const filteredFrameworks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFrameworks.filter((f) => {
      if (jurisdictionFilter !== "all" && f.jurisdiction !== jurisdictionFilter) return false;
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (q && !`${f.id} ${f.name} ${f.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allFrameworks, jurisdictionFilter, categoryFilter, searchQuery]);

  const filtersActive =
    jurisdictionFilter !== "all" || categoryFilter !== "all" || searchQuery.length > 0;

  const handleClearFilters = () => {
    setSearchQuery("");
    setJurisdictionFilter("all");
    setCategoryFilter("all");
  };

  const handleReseed = (frameworkId: string) => {
    reseedMutation.mutate(frameworkId, {
      onSuccess: (data) => {
        toast({
          title: "Reseed Triggered",
          description: data.message,
        });
        refetch();
      },
      onError: (error) => {
        toast({
          title: "Reseed Failed",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const handleViewDetails = (frameworkId: string) => {
    setSelectedFrameworkId(frameworkId);
  };

  const handleCloseDetails = () => {
    setSelectedFrameworkId(null);
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <Button
            variant="outline"
            size="icon"
            asChild
            data-testid="button-back"
            aria-label="Go back"
          >
            <Link href="/halogate-admin">
              {" "}
              <ArrowLeft className="h-4 w-4" />{" "}
            </Link>
          </Button>{" "}
          <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30">
            {" "}
            <Layers className="h-6 w-6 text-indigo-600" />{" "}
          </div>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight">Framework Management</h1>{" "}
            <p className="text-muted-foreground">
              Manage compliance frameworks, controls, and seed
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          {frameworksData && (
            <>
              {" "}
              <Badge
                variant="outline"
                className="bg-indigo-500/10 text-indigo-600 border-indigo-500/30"
                data-testid="badge-framework-count"
              >
                {filtersActive
                  ? `${filteredFrameworks.length} of ${allFrameworks.length}`
                  : allFrameworks.length}{" "}
                Frameworks
              </Badge>{" "}
              <Badge
                variant="outline"
                className="bg-slate-500/10 text-slate-600 border-slate-500/30"
                data-testid="badge-control-count"
              >
                {filteredFrameworks.reduce((sum, f) => sum + f.controlCount, 0)} Controls
              </Badge>{" "}
            </>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              syncAllMutation.mutate(undefined, {
                onSuccess: (data) => {
                  toast({
                    title: "Global Sync",
                    description: data.message,
                  });
                  refetch();
                },
                onError: (error) => {
                  toast({
                    title: "Sync Failed",
                    description: error.message,
                    variant: "destructive",
                  });
                },
              });
            }}
            disabled={isRefetching || syncAllMutation.isPending}
            data-testid="button-sync-all"
          >
            {" "}
            <RefreshCw
              className={cn(
                "h-4 w-4 mr-2",
                (isRefetching || syncAllMutation.isPending) && "animate-spin",
              )}
            />{" "}
            Sync All
          </Button>{" "}
        </div>{" "}
      </div>
      {/* Filter bar — search + jurisdiction + category. Hidden until frameworks load. */}
      {frameworksData && allFrameworks.length > 0 && (
        <Card className="border-slate-200/60">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, code, or description…"
                  className="pl-8 h-9"
                  data-testid="input-framework-search"
                />
              </div>
              <Select value={jurisdictionFilter} onValueChange={setJurisdictionFilter}>
                <SelectTrigger className="w-[200px] h-9" data-testid="select-jurisdiction">
                  <SelectValue placeholder="All jurisdictions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All jurisdictions</SelectItem>
                  {jurisdictionOptions.map((j) => (
                    <SelectItem key={j} value={j} data-testid={`option-jurisdiction-${j}`}>
                      {j}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px] h-9" data-testid="select-category">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categoryOptions.map((c) => (
                    <SelectItem key={c} value={c} data-testid={`option-category-${c}`}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filtersActive && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  data-testid="button-clear-filters"
                >
                  <X className="h-3.5 w-3.5 mr-1" /> Clear
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          <Skeleton className="h-56 w-full" /> <Skeleton className="h-56 w-full" />{" "}
          <Skeleton className="h-56 w-full" /> <Skeleton className="h-56 w-full" />{" "}
          <Skeleton className="h-56 w-full" /> <Skeleton className="h-56 w-full" />{" "}
        </div>
      ) : frameworksError ? (
        <Card>
          {" "}
          <CardContent className="py-12">
            {" "}
            <div className="text-center">
              {" "}
              <AlertTriangle className="h-10 w-10 mx-auto mb-3 text-amber-500" />{" "}
              <p className="font-medium">Failed to load frameworks</p>{" "}
              <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
                <RefreshCw className="h-3 w-3 mr-1" /> Retry
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ) : allFrameworks.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="py-12">
            {" "}
            <div className="text-center">
              {" "}
              <Layers className="h-12 w-12 mx-auto mb-3 text-slate-400" />{" "}
              <p className="font-medium text-slate-900">No Frameworks Seeded</p>{" "}
              <p className="text-sm text-muted-foreground mt-1">
                {" "}
                Seed compliance frameworks to get started
              </p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ) : filteredFrameworks.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="py-12">
            {" "}
            <div className="text-center">
              {" "}
              <Search className="h-10 w-10 mx-auto mb-3 text-slate-400" />{" "}
              <p className="font-medium text-slate-900">No frameworks match your filters</p>{" "}
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={handleClearFilters}
                data-testid="button-empty-clear-filters"
              >
                Clear filters
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {filteredFrameworks.map((framework) => (
            <FrameworkCard
              key={framework.id}
              framework={framework}
              onReseed={handleReseed}
              onViewDetails={handleViewDetails}
              isReseeding={reseedMutation.isPending}
            />
          ))}
        </div>
      )}
      <Dialog open={!!selectedFrameworkId} onOpenChange={(open) => !open && handleCloseDetails()}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh]">
          {" "}
          {isLoadingDetails ? (
            <div className="space-y-4">
              {" "}
              <Skeleton className="h-8 w-1/2" /> <Skeleton className="h-4 w-full" />{" "}
              <Skeleton className="h-64 w-full" />{" "}
            </div>
          ) : frameworkDetails ? (
            <>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle className="flex items-center gap-2">
                  {" "}
                  <Layers className="h-5 w-5 text-indigo-600" /> {frameworkDetails.name}
                  <Badge variant="outline" className="text-[10px]">
                    {" "}
                    v{frameworkDetails.version}
                  </Badge>{" "}
                  <FrameworkStatusBadge status={frameworkDetails.status} />{" "}
                </DialogTitle>{" "}
                <div className="flex items-center justify-between gap-4">
                  {" "}
                  <DialogDescription>{frameworkDetails.description}</DialogDescription>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast({
                        title: "Coming Soon",
                        description: `Configuration options for ${frameworkDetails.name} are being localized for your jurisdiction.`,
                      });
                      const blob = new Blob([JSON.stringify(frameworkDetails, null, 2)], {
                        type: "application/json",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `${frameworkDetails.name.replace(/\s+/g, "_")}_config.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                      toast({
                        title: "Configuration Exported",
                        description: `${frameworkDetails.name} configuration downloaded`,
                      });
                    }}
                    data-testid={`button-configure-${frameworkDetails.id}`}
                  >
                    {" "}
                    <Settings className="h-4 w-4 mr-2" /> Configure
                  </Button>{" "}
                </div>{" "}
              </DialogHeader>{" "}
              <div className="grid grid-cols-4 gap-3 mb-4">
                {" "}
                <div className="text-center p-3 rounded bg-slate-50 dark:bg-slate-800">
                  {" "}
                  <p className="text-2xl font-bold">{frameworkDetails.stats.total}</p>{" "}
                  <p className="text-xs text-muted-foreground">Total Controls</p>{" "}
                </div>{" "}
                <div className="text-center p-3 rounded bg-emerald-50 dark:bg-emerald-900/20">
                  {" "}
                  <p className="text-2xl font-bold text-emerald-600">
                    {frameworkDetails.stats.implemented}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Implemented</p>{" "}
                </div>{" "}
                <div className="text-center p-3 rounded bg-amber-50 dark:bg-amber-900/20">
                  {" "}
                  <p className="text-2xl font-bold text-amber-600">
                    {frameworkDetails.stats.inProgress}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">In Progress</p>{" "}
                </div>{" "}
                <div className="text-center p-3 rounded bg-slate-50 dark:bg-slate-800">
                  {" "}
                  <p className="text-2xl font-bold text-slate-600">
                    {frameworkDetails.stats.notStarted}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Not Started</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="mb-4">
                {" "}
                <div className="flex items-center justify-between text-sm mb-1">
                  {" "}
                  <span className="text-muted-foreground">Compliance Progress</span>{" "}
                  <span className="font-medium">
                    {frameworkDetails.stats.compliancePercentage}%
                  </span>{" "}
                </div>{" "}
                <Progress
                  value={frameworkDetails.stats.compliancePercentage}
                  className="h-2"
                />{" "}
              </div>{" "}
              <ScrollArea className="h-[400px]">
                {" "}
                <Table data-testid={`table-controls-${frameworkDetails.id}`}>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead className="w-[120px]">Control ID</TableHead>{" "}
                      <TableHead>Name</TableHead>{" "}
                      <TableHead className="w-[100px]">Category</TableHead>{" "}
                      <TableHead className="w-[100px]">Status</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {frameworkDetails.controls.map((control) => (
                      <TableRow key={control.id}>
                        {" "}
                        <TableCell className="font-mono text-xs">
                          {control.controlId}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <p className="font-medium text-sm">{control.name}</p>{" "}
                          {control.description && (
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {" "}
                              {control.description}
                            </p>
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline" className="text-[10px]">
                            {" "}
                            {control.category || "General"}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <ControlStatusBadge status={control.implementationStatus} />{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>{" "}
              </ScrollArea>{" "}
              <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                {" "}
                <span>Seeded: {new Date(frameworkDetails.seededAt).toLocaleDateString()}</span>{" "}
                <span>
                  Last Updated: {new Date(frameworkDetails.lastUpdated).toLocaleDateString()}
                </span>{" "}
              </div>{" "}
            </>
          ) : (
            <div className="text-center py-8">
              {" "}
              <p>Framework not found</p>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
