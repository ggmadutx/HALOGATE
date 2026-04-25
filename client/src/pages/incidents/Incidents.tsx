import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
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
  AlertTriangle,
  Plus,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle,
  Play,
  Users,
  Phone,
  Globe,
  Zap,
  Search,
  X,
} from "lucide-react";
import { format } from "date-fns";
import type { Incident, InsertIncident } from "@shared/schema";
import { insertIncidentSchema } from "@shared/schema";
import { EscalationFlow } from "@/components/ui/FlowDiagram";
import {
  type SeverityLevel,
  getSeverityBadgeVariant,
  getSeverityLabel,
} from "@shared/status-enums";

export default function Incidents({ showHeader = true }: { showHeader?: boolean }) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isSimulationOpen, setIsSimulationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const {
    data: incidents,
    isLoading,
    isError,
  } = useQuery<Incident[]>({
    queryKey: ["/api/incidents"],
  });

  const form = useForm<InsertIncident>({
    resolver: zodResolver(insertIncidentSchema),
    defaultValues: {
      title: "",
      severity: "low",
      status: "open",
      affectedSystems: "",
      responseActions: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertIncident) => {
      return await apiRequest.post("/api/incidents", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Incident Reported",
        description: "The incident has been logged and is awaiting",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Creating Incident",
        description: error.message || "Failed to create incident. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async ({ id, lessonsLearned }: { id: string; lessonsLearned: string }) => {
      return await apiRequest.patch(`/api/incidents/${id}`, {
        status: "resolved",
        resolvedAt: new Date().toISOString(),
        lessonsLearned,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      toast({
        title: "Incident Resolved",
        description: "The incident has been closed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Resolving Incident",
        description: error.message || "Failed to resolve incident. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertIncident) => {
    createMutation.mutate(data);
  };

  const filteredIncidents = (incidents || []).filter((i) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      i.title?.toLowerCase().includes(q) ||
      i.description?.toLowerCase().includes(q) ||
      i.affectedSystems?.toLowerCase().includes(q);
    const matchesSeverity = severityFilter === "all" || i.severity === severityFilter;
    const matchesStatus = statusFilter === "all" || i.status === statusFilter;
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const openIncidents = filteredIncidents.filter(
    (i) => i.status !== "closed" && i.status !== "resolved",
  );
  const closedIncidents = filteredIncidents.filter(
    (i) => i.status === "closed" || i.status === "resolved",
  );
  const hasActiveFilters = searchQuery || severityFilter !== "all" || statusFilter !== "all";

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold">Incident Response</h1>{" "}
            <p className="text-muted-foreground mt-1">
              <GlossaryTerm termKey="gdpr">GDPR</GlossaryTerm> Art. 33–34 breach notification and
              cross-framework incident management
            </p>{" "}
          </div>{" "}
          <div className="flex gap-2">
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsSimulationOpen(true)}
              data-testid="button-tabletop"
            >
              {" "}
              <Play className="h-4 w-4 mr-2" /> Tabletop Exercise
            </Button>{" "}
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              data-testid="button-report-incident"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Report Incident
            </Button>{" "}
          </div>{" "}
        </div>
      )}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Report New Incident</DialogTitle>{" "}
            <DialogDescription> Document a privacy or security incident</DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {" "}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Incident Title</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Brief description of the incident"
                        {...field}
                        data-testid="input-incident-title"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Severity</FormLabel>{" "}
                    <Select onValueChange={field.onChange} defaultValue={field.value || "low"}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-severity">
                          {" "}
                          <SelectValue placeholder="Select severity" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="low">Low</SelectItem>{" "}
                        <SelectItem value="medium">Medium</SelectItem>{" "}
                        <SelectItem value="high">High</SelectItem>{" "}
                        <SelectItem value="critical">Critical</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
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
                        placeholder="Detailed description of what happened..."
                        rows={4}
                        {...field}
                        value={field.value || ""}
                        data-testid="textarea-incident-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="affectedSystems"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Affected Systems</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="e.g., KYC Database, Smart Contract X"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-affected-systems"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="responseActions"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Immediate Response Actions</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="What actions have been taken so far..."
                        rows={3}
                        {...field}
                        value={field.value || ""}
                        data-testid="textarea-response-actions"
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
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-incident"
                >
                  {" "}
                  {createMutation.isPending ? "Reporting..." : "Report Incident"}
                </Button>{" "}
              </div>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Open Incidents</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-5 w-5 text-amber-500" />{" "}
              <span className="text-2xl font-semibold">
                {
                  (incidents || []).filter((i) => i.status !== "closed" && i.status !== "resolved")
                    .length
                }
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Resolved</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <CheckCircle className="h-5 w-5 text-green-500" />{" "}
              <span className="text-2xl font-semibold">
                {
                  (incidents || []).filter((i) => i.status === "closed" || i.status === "resolved")
                    .length
                }
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Critical / High</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <AlertCircle className="h-5 w-5 text-red-500" />{" "}
              <span className="text-2xl font-semibold">
                {
                  (incidents || []).filter(
                    (i) => i.severity === "critical" || i.severity === "high",
                  ).length
                }
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        {" "}
        <div className="relative flex-1">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search incidents…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />{" "}
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {" "}
              <X className="h-4 w-4" />{" "}
            </button>
          )}
        </div>{" "}
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          {" "}
          <SelectTrigger className="w-full sm:w-[150px]">
            {" "}
            <SelectValue placeholder="Severity" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All Severities</SelectItem>{" "}
            <SelectItem value="critical">Critical</SelectItem>{" "}
            <SelectItem value="high">High</SelectItem>{" "}
            <SelectItem value="medium">Medium</SelectItem>{" "}
            <SelectItem value="low">Low</SelectItem>{" "}
          </SelectContent>{" "}
        </Select>{" "}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          {" "}
          <SelectTrigger className="w-full sm:w-[140px]">
            {" "}
            <SelectValue placeholder="Status" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All Statuses</SelectItem>{" "}
            <SelectItem value="open">Open</SelectItem>{" "}
            <SelectItem value="resolved">Resolved</SelectItem>{" "}
            <SelectItem value="closed">Closed</SelectItem>{" "}
          </SelectContent>{" "}
        </Select>{" "}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setSeverityFilter("all");
              setStatusFilter("all");
            }}
            className="text-muted-foreground"
          >
            {" "}
            <X className="h-4 w-4 mr-1" /> Clear
          </Button>
        )}
      </div>{" "}
      {/* Escalation Protocol */}
      <EscalationFlow
        title="Escalation Protocol"
        description="Incident severity levels and response procedures"
        levels={[
          {
            id: "level-1",
            label: "Initial Response",
            severity: "P4 - Low",
            responseTime: "24-48 hours",
            escalateTo: ["On-Call Engineer", "Security Team"],
            color: "bg-green-500",
            icon: <Users className="h-5 w-5" />,
          },
          {
            id: "level-2",
            label: "Team Lead Escalation",
            severity: "P3 - Medium",
            responseTime: "4-8 hours",
            escalateTo: ["Engineering Lead", "Privacy Officer"],
            color: "bg-amber-500",
            icon: <Phone className="h-5 w-5" />,
          },
          {
            id: "level-3",
            label: "Management Escalation",
            severity: "P2 - High",
            responseTime: "1-2 hours",
            escalateTo: ["DPO", "CISO", "Legal"],
            color: "bg-orange-500",
            icon: <Globe className="h-5 w-5" />,
          },
          {
            id: "level-4",
            label: "Executive Response",
            severity: "P1 - Critical",
            responseTime: "Immediate (15 min)",
            escalateTo: ["CEO", "Board", "External Counsel"],
            color: "bg-red-500",
            icon: <Zap className="h-5 w-5" />,
          },
        ]}
        data-testid="escalation-flowchart"
      />{" "}
      {/* Open Incidents */}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <AlertTriangle className="h-5 w-5" /> Open Incidents
          </CardTitle>{" "}
          <CardDescription>Incidents requiring immediate attention</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : openIncidents.length > 0 ? (
            <div className="space-y-4">
              {" "}
              {openIncidents.map((incident) => {
                const variant = getSeverityBadgeVariant(
                  (incident.severity as SeverityLevel) || "low",
                );
                const label = getSeverityLabel((incident.severity as SeverityLevel) || "low");
                return (
                  <Card
                    key={incident.id}
                    className="border-l-4 border-l-amber-500"
                    data-testid={`card-incident-${incident.id}`}
                  >
                    {" "}
                    <CardContent className="pt-4">
                      {" "}
                      <div className="flex items-start justify-between gap-4">
                        {" "}
                        <div className="space-y-2 flex-1">
                          {" "}
                          <div className="flex items-center gap-2 flex-wrap">
                            {" "}
                            <h4 className="font-semibold">{incident.title}</h4>{" "}
                            <Badge variant={variant}> {label}</Badge>{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {" "}
                            {incident.description}
                          </p>{" "}
                          {incident.affectedSystems && (
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              Affected: {incident.affectedSystems}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {" "}
                            Reported:{" "}
                            {incident.createdAt
                              ? format(new Date(incident.createdAt), "MMM d, yyyy h:mm a")
                              : "-"}
                          </p>{" "}
                        </div>{" "}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            resolveMutation.mutate({ id: incident.id, lessonsLearned: "" })
                          }
                          disabled={resolveMutation.isPending}
                          data-testid={`button-resolve-${incident.id}`}
                        >
                          {" "}
                          <CheckCircle className="h-4 w-4 mr-1" /> Resolve
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" /> <p>No open incidents</p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      {/* Resolved Incidents */}
      {closedIncidents.length > 0 && (
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <CheckCircle className="h-5 w-5" /> Resolved Incidents
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-4">
              {" "}
              {closedIncidents.map((incident) => (
                <div
                  key={incident.id}
                  className="flex items-center gap-4 p-3 rounded-md bg-muted/50"
                >
                  {" "}
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <p className="font-medium truncate">{incident.title}</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      Resolved:{" "}
                      {incident.resolvedAt
                        ? format(new Date(incident.resolvedAt), "MMM d, yyyy")
                        : "-"}
                    </p>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      {/* Tabletop Exercise Dialog */}
      <Dialog open={isSimulationOpen} onOpenChange={setIsSimulationOpen}>
        {" "}
        <DialogContent className="max-w-3xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Tabletop Exercise: Data Breach Simulation</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Practice your incident response procedures with this scenario
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-6">
            {" "}
            <Card className="border-red-500/50 bg-red-50/50 dark:bg-red-950/20">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-red-600 dark:text-red-400">
                  {" "}
                  Scenario: KYC Database Exposure
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4 text-sm">
                {" "}
                <p>
                  {" "}
                  Your security monitoring tool has detected that the KYC database containing 10,000
                  user records (names, emails, ID documents) was briefly exposed due to a
                  misconfigured cloud storage bucket. The exposure lasted approximately 4 hours.
                </p>{" "}
                <p className="font-medium">Affected Data:</p>{" "}
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  {" "}
                  <li>Full names and email addresses</li>{" "}
                  <li>Government-issued ID document images</li>{" "}
                  <li>Wallet addresses linked to identities</li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="space-y-4">
              {" "}
              <h4 className="font-semibold">Response Checklist:</h4>{" "}
              <div className="space-y-3">
                {" "}
                {[
                  "Immediately secure the exposed bucket",
                  "Activate Incident Response Team (IRT)",
                  "Document timeline and scope of exposure",
                  "Assess if data was actually accessed/downloaded",
                  "Notify affected users within 72 hours (GDPR)",
                  "Report to relevant Data Protection Authority",
                  "Consider crypto-shredding for affected wallets",
                  "Conduct post-incident review",
                ].map((step, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-md bg-muted/50">
                    {" "}
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {" "}
                      {index + 1}
                    </div>{" "}
                    <span className="text-sm">{step}</span>{" "}
                  </div>
                ))}
              </div>{" "}
            </div>{" "}
            <div className="flex justify-end">
              {" "}
              <Button onClick={() => setIsSimulationOpen(false)}> Close Exercise</Button>{" "}
            </div>{" "}
          </div>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export function IncidentsContent() {
  return <Incidents showHeader={false} />;
}
