import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  CalendarIcon,
  Filter,
  History,
  User,
  FileText,
  Eye,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AuditLog } from "@shared/schema";
import AuditEventDetail from "@/components/audit/AuditEventDetail";

const ACTION_TYPES = [
  { value: "create", label: "Create" },
  { value: "update", label: "Update" },
  { value: "delete", label: "Delete" },
  { value: "view", label: "View" },
  { value: "export", label: "Export" },
  { value: "login", label: "Login" },
  { value: "logout", label: "Logout" },
];

const RESOURCE_TYPES = [
  { value: "policy", label: "Policy" },
  { value: "dsar", label: "DSAR" },
  { value: "incident", label: "Incident" },
  { value: "training", label: "Training" },
  { value: "vendor", label: "Vendor" },
  { value: "data_inventory", label: "Data Inventory" },
  { value: "encryption_key", label: "Encryption Key" },
  { value: "audit_log", label: "Audit Log" },
  { value: "report", label: "Report" },
  { value: "user", label: "User" },
];

function getActionBadgeVariant(
  action: string | null | undefined,
): "default" | "secondary" | "destructive" | "outline" {
  switch ((action || "").toLowerCase()) {
    case "create":
    case "login":
      return "default";
    case "view":
    case "export":
      return "secondary";
    case "update":
      return "outline";
    case "delete":
    case "logout":
      return "destructive";
    default:
      return "secondary";
  }
}

function getActionBadgeClass(action: string | null | undefined): string {
  switch ((action || "").toLowerCase()) {
    case "create":
    case "login":
      return "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30";
    case "view":
    case "export":
      return "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30";
    case "update":
      return "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30";
    case "delete":
    case "logout":
      return "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30";
    default:
      return "";
  }
}

export default function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [action, setAction] = useState<string>("");
  const [resourceType, setResourceType] = useState<string>("");
  const [userSearch, setUserSearch] = useState<string>("");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const buildQueryString = () => {
    const params = new URLSearchParams();
    params.set("page", page.toString());
    params.set("limit", limit.toString());
    if (action) params.set("action", action);
    if (resourceType) params.set("resourceType", resourceType);
    if (userSearch) params.set("userId", userSearch);
    if (startDate) params.set("startDate", startDate.toISOString());
    if (endDate) params.set("endDate", endDate.toISOString());
    return params.toString();
  };

  const { data, isLoading, isError, refetch } = useQuery<{ logs: AuditLog[]; total: number }>({
    queryKey: [
      "/api/audit-log",
      page,
      limit,
      action,
      resourceType,
      userSearch,
      startDate?.toISOString(),
      endDate?.toISOString(),
    ],
    queryFn: async () => {
      const response = await fetch(`/api/audit-log?${buildQueryString()}`);
      if (!response.ok) throw new Error("Failed to fetch audit logs");
      return response.json();
    },
    refetchInterval: autoRefresh ? 10000 : false,
  });

  const handleViewDetails = (log: AuditLog) => {
    setSelectedLog(log);
    setDetailOpen(true);
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (action) params.set("action", action);
    if (resourceType) params.set("resourceType", resourceType);
    if (userSearch) params.set("userId", userSearch);
    if (startDate) params.set("startDate", startDate.toISOString());
    if (endDate) params.set("endDate", endDate.toISOString());

    window.location.href = `/api/audit-log/export?${params.toString()}`;
  };

  const clearFilters = () => {
    setAction("");
    setResourceType("");
    setUserSearch("");
    setStartDate(undefined);
    setEndDate(undefined);
    setPage(1);
  };

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1
            className="text-2xl font-semibold flex items-center gap-2"
            data-testid="text-page-title"
          >
            {" "}
            <History className="h-6 w-6" /> Audit Trail
          </h1>{" "}
          <p className="text-muted-foreground mt-1">Track all user activities</p>{" "}
        </div>{" "}
        <div className="flex items-center gap-4 flex-wrap">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <Switch
              id="auto-refresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
              data-testid="switch-auto-refresh"
            />{" "}
            <Label htmlFor="auto-refresh" className="text-sm text-muted-foreground cursor-pointer">
              {" "}
              Auto-refresh
            </Label>{" "}
          </div>{" "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            data-testid="button-refresh"
          >
            {" "}
            <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} /> Refresh
          </Button>{" "}
          <Button onClick={handleExport} data-testid="button-export-csv">
            {" "}
            <Download className="h-4 w-4 mr-2" /> Export to CSV
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-4">
          {" "}
          <CardTitle className="text-base flex items-center gap-2">
            {" "}
            <Filter className="h-4 w-4" /> Filters
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="start-date">Start Date</Label>{" "}
              <Popover>
                {" "}
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDate && "text-muted-foreground",
                    )}
                    data-testid="button-start-date"
                  >
                    {" "}
                    <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                    {startDate ? format(startDate, "PP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>{" "}
                <PopoverContent className="w-auto p-0" align="start">
                  {" "}
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={(date) => {
                      setStartDate(date);
                      setPage(1);
                    }}
                    initialFocus
                  />{" "}
                </PopoverContent>{" "}
              </Popover>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="end-date">End Date</Label>{" "}
              <Popover>
                {" "}
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground",
                    )}
                    data-testid="button-end-date"
                  >
                    {" "}
                    <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                    {endDate ? format(endDate, "PP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>{" "}
                <PopoverContent className="w-auto p-0" align="start">
                  {" "}
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => {
                      setEndDate(date);
                      setPage(1);
                    }}
                    initialFocus
                  />{" "}
                </PopoverContent>{" "}
              </Popover>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="action-filter">Action Type</Label>{" "}
              <Select
                value={action}
                onValueChange={(value) => {
                  setAction(value === "all" ? "" : value);
                  setPage(1);
                }}
              >
                {" "}
                <SelectTrigger id="action-filter" data-testid="select-action-type">
                  {" "}
                  <SelectValue placeholder="All actions" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All actions</SelectItem>{" "}
                  {ACTION_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {" "}
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="resource-filter">Resource Type</Label>{" "}
              <Select
                value={resourceType}
                onValueChange={(value) => {
                  setResourceType(value === "all" ? "" : value);
                  setPage(1);
                }}
              >
                {" "}
                <SelectTrigger id="resource-filter" data-testid="select-resource-type">
                  {" "}
                  <SelectValue placeholder="All resources" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All resources</SelectItem>{" "}
                  {RESOURCE_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {" "}
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="user-search">User Search</Label>{" "}
              <div className="relative">
                {" "}
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  id="user-search"
                  placeholder="Search user ID..."
                  value={userSearch}
                  onChange={(e) => {
                    setUserSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                  data-testid="input-user-search"
                />{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex justify-end mt-4">
            {" "}
            <Button variant="ghost" onClick={clearFilters} data-testid="button-clear-filters">
              {" "}
              Clear Filters
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardContent className="pt-6">
          {" "}
          {isLoading ? (
            <div className="space-y-4">
              {" "}
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <>
              {" "}
              <div className="rounded-md border">
                {" "}
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead className="w-[180px]">Timestamp</TableHead>{" "}
                      <TableHead className="w-[180px]">User</TableHead>{" "}
                      <TableHead className="w-[100px]">Action</TableHead>{" "}
                      <TableHead className="w-[140px]">Resource Type</TableHead>{" "}
                      <TableHead>Resource</TableHead>{" "}
                      <TableHead className="w-[200px]">Details</TableHead>{" "}
                      <TableHead className="w-[80px]">View</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {data?.logs && data.logs.length > 0 ? (
                      (data?.logs || []).map((log) => (
                        <TableRow key={log.id} data-testid={`row-audit-log-${log.id}`}>
                          {" "}
                          <TableCell className="font-mono text-sm">
                            {" "}
                            {log.createdAt
                              ? format(new Date(log.createdAt), "MMM d, yyyy HH:mm:ss")
                              : "-"}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex flex-col">
                              {" "}
                              <span className="font-medium text-sm">
                                {" "}
                                {log.userName || "System"}
                              </span>{" "}
                              {log.userId && (
                                <span className="text-xs text-muted-foreground truncate max-w-[150px]">
                                  {" "}
                                  {log.userId}
                                </span>
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant="outline"
                              className={cn("capitalize", getActionBadgeClass(log.action))}
                              data-testid={`badge-action-${log.id}`}
                            >
                              {" "}
                              {log.action}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                              <span className="capitalize">
                                {" "}
                                {log.resourceType.replace(/_/g, " ")}
                              </span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex flex-col">
                              {" "}
                              {log.resourceName && (
                                <span className="font-medium text-sm truncate max-w-[200px]">
                                  {" "}
                                  {log.resourceName}
                                </span>
                              )}
                              {log.resourceId && (
                                <span className="text-xs text-muted-foreground font-mono truncate max-w-[200px]">
                                  {" "}
                                  {log.resourceId}
                                </span>
                              )}
                              {!log.resourceName && !log.resourceId && (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {log.details ? (
                              <span className="text-xs text-muted-foreground font-mono truncate max-w-[180px] block">
                                {" "}
                                {JSON.stringify(log.details).substring(0, 50)}
                                {JSON.stringify(log.details).length > 50 && "..."}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleViewDetails(log)}
                              data-testid={`button-view-log-${log.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        {" "}
                        <TableCell colSpan={7} className="text-center py-8">
                          {" "}
                          <div className="text-muted-foreground">
                            {" "}
                            <History className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                            <p>No audit logs found</p>{" "}
                            <p className="text-sm">
                              Activities will appear here as they occur
                            </p>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>{" "}
              </div>{" "}
              <div className="flex items-center justify-between mt-4">
                {" "}
                <div className="text-sm text-muted-foreground">
                  {" "}
                  {data?.total
                    ? `Showing ${(page - 1) * limit + 1}-${Math.min(
                        page * limit,
                        data.total,
                      )} of ${data.total} entries`
                    : "No entries"}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    data-testid="button-prev-page"
                  >
                    {" "}
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </Button>{" "}
                  <span className="text-sm text-muted-foreground px-2">
                    {" "}
                    Page {page} of {totalPages || 1}
                  </span>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    data-testid="button-next-page"
                  >
                    {" "}
                    Next
                    <ChevronRight className="h-4 w-4" />{" "}
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <AuditEventDetail log={selectedLog} open={detailOpen} onOpenChange={setDetailOpen} />{" "}
    </div>
  );
}
