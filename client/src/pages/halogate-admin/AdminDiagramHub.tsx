import { useState, useEffect } from "react";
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

const API_BASE = "/api/admin/diagrams";

export default function AdminDiagramHub() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Diagram | null>(null);

  useEffect(() => {
    document.title = "Platform Diagram Studio - Halogate Admin";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        "content",
        "Platform-level architecture, audit evidence, and system documentation diagrams.",
      );
    } else {
      const newMeta = document.createElement("meta");
      newMeta.name = "description";
      newMeta.content =
        "Platform-level architecture, audit evidence, and system documentation diagrams.";
      document.head.appendChild(newMeta);
    }
  }, []);

  const {
    data: diagrams,
    isLoading,
    isError,
  } = useQuery<Diagram[]>({
    queryKey: [API_BASE],
    queryFn: async () => {
      const res = await fetch(API_BASE, { credentials: "include" });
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
      const res = await apiRequest("POST", API_BASE, payload);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [API_BASE] });
      toast({ title: "Diagram created", description: `"${data.name || name}" created` });
      setCreateDialogOpen(false);
      setName("");
      setDescription("");
      setSelectedType("");
      navigate(`/halogate-admin/diagrams/${data.id}`);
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
      await apiRequest("DELETE", `${API_BASE}/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_BASE] });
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
          <Badge variant="secondary" data-testid="badge-admin-diagramming">
            Platform Diagramming
          </Badge>{" "}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {" "}
            <div>
              {" "}
              <h1
                className="text-2xl font-bold text-foreground"
                data-testid="text-admin-page-title"
              >
                Platform Diagram Studio
              </h1>{" "}
              <p className="text-muted-foreground mt-1 max-w-2xl">
                Platform-level architecture, audit evidence
              </p>{" "}
            </div>{" "}
            <Button onClick={() => openCreateDialog()} data-testid="button-admin-new-diagram">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Diagram
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div>
          {" "}
          <h2
            className="text-lg font-semibold text-foreground mb-4"
            data-testid="text-admin-section-types"
          >
            Create New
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
                  data-testid={`card-admin-type-${dt.value}`}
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
            data-testid="text-admin-section-diagrams"
          >
            Platform Diagrams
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
          ) : isError ? (
            <Card data-testid="card-admin-diagrams-error">
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                {" "}
                <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />{" "}
                <p className="text-sm font-medium">Failed to load diagrams</p>{" "}
              </CardContent>{" "}
            </Card>
          ) : diagramList.length === 0 ? (
            <Card data-testid="card-admin-empty-state">
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                {" "}
                <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />{" "}
                <h3 className="text-lg font-medium text-foreground">No platform diagrams yet</h3>{" "}
                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                  Get started by selecting a diagram type
                </p>{" "}
                <Button
                  className="mt-4"
                  onClick={() => openCreateDialog()}
                  data-testid="button-admin-empty-create"
                >
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Create Your First Platform Diagram
                </Button>{" "}
              </CardContent>{" "}
            </Card>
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
                    data-testid={`card-admin-diagram-${diagram.id}`}
                  >
                    {" "}
                    <Link href={`/halogate-admin/diagrams/${diagram.id}`} className="block">
                      {" "}
                      <CardHeader className="pb-2">
                        {" "}
                        <div className="flex items-start justify-between gap-2">
                          {" "}
                          <CardTitle
                            className="text-base"
                            data-testid={`text-admin-diagram-name-${diagram.id}`}
                          >
                            {" "}
                            {diagram.name}
                          </CardTitle>{" "}
                          <Badge
                            variant="outline"
                            className="text-xs shrink-0"
                            data-testid={`badge-admin-type-${diagram.id}`}
                          >
                            {" "}
                            <TypeIcon className="h-3 w-3 mr-1" /> {typeInfo?.label || diagram.type}
                          </Badge>{" "}
                        </div>{" "}
                        {diagram.description && (
                          <CardDescription
                            className="text-xs line-clamp-2"
                            data-testid={`text-admin-diagram-desc-${diagram.id}`}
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
                          data-testid={`text-admin-diagram-date-${diagram.id}`}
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
                        data-testid={`button-admin-delete-diagram-${diagram.id}`}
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
        <DialogContent data-testid="dialog-admin-create-diagram">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create New Platform Diagram</DialogTitle>{" "}
            <DialogDescription>
              Configure your new platform diagram. You can customize it further in the editor.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-2">
            {" "}
            <div className="space-y-2">
              {" "}
              <label className="text-sm font-medium text-foreground" htmlFor="admin-diagram-name">
                {" "}
                Name <span className="text-destructive">*</span>{" "}
              </label>{" "}
              <Input
                id="admin-diagram-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Platform Architecture Overview"
                data-testid="input-admin-diagram-name"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <label className="text-sm font-medium text-foreground" htmlFor="admin-diagram-type">
                {" "}
                Type <span className="text-destructive">*</span>{" "}
              </label>{" "}
              <Select value={selectedType} onValueChange={setSelectedType}>
                {" "}
                <SelectTrigger data-testid="select-admin-diagram-type">
                  {" "}
                  <SelectValue placeholder="Select a diagram type" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {DIAGRAM_TYPES.map((dt) => (
                    <SelectItem
                      key={dt.value}
                      value={dt.value}
                      data-testid={`option-admin-type-${dt.value}`}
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
              <label
                className="text-sm font-medium text-foreground"
                htmlFor="admin-diagram-description"
              >
                {" "}
                Description
              </label>{" "}
              <Textarea
                id="admin-diagram-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description for this diagram"
                rows={3}
                data-testid="input-admin-diagram-description"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              data-testid="button-admin-cancel-create"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleCreate}
              disabled={!name.trim() || !selectedType || createMutation.isPending}
              data-testid="button-admin-confirm-create"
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
