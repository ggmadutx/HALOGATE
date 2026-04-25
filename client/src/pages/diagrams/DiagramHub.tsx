import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  GitBranch,
  Workflow,
  AlertTriangle,
  Layers,
  ShieldAlert,
  Users,
  Server,
  Cog,
  Plus,
  Trash2,
  Loader2,
  FileText,
} from "lucide-react";
import { format } from "date-fns";

interface Diagram {
  id: number | string;
  name: string;
  type: string;
  description?: string;
  updatedAt?: string;
  createdAt?: string;
}

const DIAGRAM_TYPES = [
  {
    value: "data_flow",
    label: "Data Flow",
    description: "Map how personal data moves through your systems",
    icon: GitBranch,
  },
  {
    value: "workflow",
    label: "Workflow",
    description: "Design automated compliance workflows",
    icon: Workflow,
  },
  {
    value: "risk_assessment",
    label: "Risk Assessment",
    description: "Visualize threats, vulnerabilities, and controls",
    icon: AlertTriangle,
  },
  {
    value: "compliance_architecture",
    label: "Compliance Architecture",
    description: "Map frameworks, controls, and policies",
    icon: Layers,
  },
  {
    value: "incident_response",
    label: "Incident Response",
    description: "Design incident response procedures",
    icon: ShieldAlert,
  },
  {
    value: "org_chart",
    label: "Org Chart",
    description: "Organizational structure and governance",
    icon: Users,
  },
  {
    value: "infrastructure",
    label: "Infrastructure",
    description: "System architecture and network topology",
    icon: Server,
  },
  {
    value: "process_map",
    label: "Process Map",
    description: "Business process documentation",
    icon: Cog,
  },
] as const;

const TYPE_CONFIG: Record<string, { label: string; icon: typeof GitBranch }> = {};
DIAGRAM_TYPES.forEach((t) => {
  TYPE_CONFIG[t.value] = { label: t.label, icon: t.icon };
});

export default function DiagramHub() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Diagram | null>(null);

  const {
    data: diagrams,
    isLoading,
    isError,
  } = useQuery<Diagram[]>({
    queryKey: ["/api/diagrams"],
    queryFn: async () => {
      const res = await fetch("/api/diagrams", { credentials: "include" });
      if (!res.ok) {
        if (res.status === 404) return [];
        throw new Error("Failed to fetch diagrams");
      }
      const data = await res.json();
      return Array.isArray(data) ? data : data.diagrams || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: { name: string; type: string; description: string }) => {
      const res = await apiRequest("POST", "/api/diagrams", payload);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/diagrams"] });
      toast({ title: "Diagram created", description: `"${data.name || name}" created` });
      setCreateDialogOpen(false);
      setName("");
      setDescription("");
      setSelectedType("");
      navigate(`/diagrams/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to create diagram",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number | string) => {
      await apiRequest("DELETE", `/api/diagrams/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/diagrams"] });
      toast({ title: "Diagram deleted", description: "The diagram removed." });
      setDeleteTarget(null);
    },
    onError: (error) => {
      toast({
        title: "Failed to delete diagram",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    },
  });

  const openCreateDialog = (type?: string) => {
    setSelectedType(type || "");
    setName("");
    setDescription("");
    setCreateDialogOpen(true);
  };

  const handleCreate = () => {
    if (!name.trim()) return;
    if (!selectedType) return;
    createMutation.mutate({
      name: name.trim(),
      type: selectedType,
      description: description.trim(),
    });
  };

  const diagramList = diagrams || [];

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {" "}
        <div className="space-y-2">
          {" "}
          <Badge variant="secondary" data-testid="badge-visual-diagramming">
            Sovereignty Visualization
          </Badge>{" "}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
                Architecture Blueprint Studio
              </h1>{" "}
              <p className="text-muted-foreground mt-1 max-w-2xl">
                Design and manage institutional blueprints for data sovereignty,
              </p>{" "}
            </div>{" "}
            <Button onClick={() => openCreateDialog()} data-testid="button-new-diagram">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Blueprint
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div>
          {" "}
          <h2
            className="text-lg font-semibold text-foreground mb-4"
            data-testid="text-section-types"
          >
            Architect New
          </h2>{" "}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            {DIAGRAM_TYPES.map((dt) => {
              const Icon = dt.icon;
              return (
                <Card
                  key={dt.value}
                  className="cursor-pointer hover-elevate"
                  onClick={() => openCreateDialog(dt.value)}
                  data-testid={`card-type-${dt.value}`}
                >
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-md bg-muted">
                        {" "}
                        <Icon className="h-5 w-5 text-foreground" />{" "}
                      </div>{" "}
                      <CardTitle className="text-sm">{dt.label}</CardTitle>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <CardDescription className="text-xs">{dt.description}</CardDescription>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
        <div>
          {" "}
          <h2
            className="text-lg font-semibold text-foreground mb-4"
            data-testid="text-section-diagrams"
          >
            Your Diagrams
          </h2>{" "}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <Skeleton className="h-5 w-3/4" /> <Skeleton className="h-4 w-1/2 mt-2" />{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-2/3 mt-2" />{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          ) : diagramList.length === 0 ? (
            <EmptyState
              variant="forensic"
              showGriot={true}
              icon={FileText}
              title="Architecting Sovereign Blueprints"
              description="Architecture blueprints provide forensic visibility into data sovereignty, risk topologies, and institutional response plans — critical artifacts for auditors evaluating your institutional maturity."
              regulatory="Architecture blueprints are mandatory under GDPR Art. 30 and MiCA Article 62 to document processing sovereignty and cross-border controls."
              steps={[
                "Select an architecture type (data sovereignty, risk topology, etc.)",
                "Map your institutional systems, data subjects, and sovereignty flows",
                "Export as forensic evidence for your institutional attestation",
              ]}
              actions={[
                {
                  label: "Initialize First Blueprint",
                  onClick: () => openCreateDialog(),
                  variant: "premium",
                },
              ]}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {diagramList.map((diagram) => {
                const typeInfo = TYPE_CONFIG[diagram.type];
                const TypeIcon = typeInfo?.icon || FileText;
                return (
                  <Card
                    key={diagram.id}
                    className="hover-elevate group"
                    data-testid={`card-diagram-${diagram.id}`}
                  >
                    {" "}
                    <Link href={`/diagrams/${diagram.id}`} className="block">
                      {" "}
                      <CardHeader className="pb-2">
                        {" "}
                        <div className="flex items-start justify-between gap-2">
                          {" "}
                          <CardTitle
                            className="text-base"
                            data-testid={`text-diagram-name-${diagram.id}`}
                          >
                            {" "}
                            {diagram.name}
                          </CardTitle>{" "}
                          <Badge
                            variant="outline"
                            className="text-xs shrink-0"
                            data-testid={`badge-type-${diagram.id}`}
                          >
                            {" "}
                            <TypeIcon className="h-3 w-3 mr-1" /> {typeInfo?.label || diagram.type}
                          </Badge>{" "}
                        </div>{" "}
                        {diagram.description && (
                          <CardDescription
                            className="text-xs line-clamp-2"
                            data-testid={`text-diagram-desc-${diagram.id}`}
                          >
                            {" "}
                            {diagram.description}
                          </CardDescription>
                        )}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <p
                          className="text-xs text-muted-foreground"
                          data-testid={`text-diagram-date-${diagram.id}`}
                        >
                          {" "}
                          {diagram.updatedAt
                            ? `Updated ${format(new Date(diagram.updatedAt), "MMM d, yyyy")}`
                            : diagram.createdAt
                              ? `Created ${format(new Date(diagram.createdAt), "MMM d, yyyy")}`
                              : ""}
                        </p>{" "}
                      </CardContent>{" "}
                    </Link>{" "}
                    <div className="px-6 pb-4">
                      {" "}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDeleteTarget(diagram);
                        }}
                        data-testid={`button-delete-diagram-${diagram.id}`}
                      >
                        {" "}
                        <Trash2 className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </Card>
                );
              })}
            </div>
          )}
        </div>{" "}
      </div>{" "}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        {" "}
        <DialogContent data-testid="dialog-create-diagram">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create New Diagram</DialogTitle>{" "}
            <DialogDescription>
              Configure your new diagram. You can customize it further in the editor.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-2">
            {" "}
            <div className="space-y-2">
              {" "}
              <label className="text-sm font-medium text-foreground" htmlFor="diagram-name">
                {" "}
                Name <span className="text-destructive">*</span>{" "}
              </label>{" "}
              <Input
                id="diagram-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Customer Data Flow"
                data-testid="input-diagram-name"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <label className="text-sm font-medium text-foreground" htmlFor="diagram-type">
                {" "}
                Type <span className="text-destructive">*</span>{" "}
              </label>{" "}
              <Select value={selectedType} onValueChange={setSelectedType}>
                {" "}
                <SelectTrigger data-testid="select-diagram-type">
                  {" "}
                  <SelectValue placeholder="Select a diagram type" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {DIAGRAM_TYPES.map((dt) => (
                    <SelectItem
                      key={dt.value}
                      value={dt.value}
                      data-testid={`option-type-${dt.value}`}
                    >
                      {" "}
                      {dt.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <label className="text-sm font-medium text-foreground" htmlFor="diagram-description">
                {" "}
                Description
              </label>{" "}
              <Textarea
                id="diagram-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description for this diagram"
                rows={3}
                data-testid="input-diagram-description"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              data-testid="button-cancel-create"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleCreate}
              disabled={!name.trim() || !selectedType || createMutation.isPending}
              data-testid="button-confirm-create"
            >
              {" "}
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              Create Diagram
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Diagram"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="destructive"
        isLoading={deleteMutation.isPending}
      />{" "}
    </div>
  );
}
