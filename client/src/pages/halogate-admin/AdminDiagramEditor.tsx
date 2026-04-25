import { useState, useCallback, useMemo, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type Node, type Edge } from "@xyflow/react";
import { DiagramCanvas } from "@/components/diagrams/DiagramCanvas";
import { DataFlowNode } from "@/components/diagrams/nodes/DataFlowNode";
import { WorkflowNode } from "@/components/diagrams/nodes/WorkflowNode";
import { RiskNode } from "@/components/diagrams/nodes/RiskNode";
import { ComplianceNode } from "@/components/diagrams/nodes/ComplianceNode";
import { GenericNode } from "@/components/diagrams/nodes/GenericNode";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Plus,
  Save,
  Settings,
  GitBranch,
  Workflow,
  AlertTriangle,
  Layers,
  ShieldAlert,
  Users,
  Server,
  Cog,
  Loader2,
  FileDown,
} from "lucide-react";
import type {
  Diagram,
  DiagramNode as DbDiagramNode,
  DiagramEdge as DbDiagramEdge,
} from "@shared/schema";

const allNodeTypes = {
  dataFlow: DataFlowNode,
  workflow: WorkflowNode,
  risk: RiskNode,
  compliance: ComplianceNode,
  generic: GenericNode,
};

const diagramTypeConfig: Record<
  string,
  {
    label: string;
    icon: any;
    nodeType: string;
    defaultNodeSubTypes: { value: string; label: string }[];
  }
> = {
  data_flow: {
    label: "Data Flow",
    icon: GitBranch,
    nodeType: "dataFlow",
    defaultNodeSubTypes: [
      { value: "source", label: "Data Source" },
      { value: "processing", label: "Processing" },
      { value: "storage", label: "Storage" },
      { value: "destination", label: "Destination" },
      { value: "external", label: "External System" },
    ],
  },
  workflow: {
    label: "Workflow",
    icon: Workflow,
    nodeType: "workflow",
    defaultNodeSubTypes: [
      { value: "trigger", label: "Trigger" },
      { value: "action", label: "Action" },
      { value: "condition", label: "Condition" },
      { value: "notification", label: "Notification" },
      { value: "approval", label: "Approval" },
      { value: "end", label: "End" },
    ],
  },
  risk_assessment: {
    label: "Risk Assessment",
    icon: AlertTriangle,
    nodeType: "risk",
    defaultNodeSubTypes: [
      { value: "threat", label: "Threat" },
      { value: "vulnerability", label: "Vulnerability" },
      { value: "control", label: "Control" },
      { value: "asset", label: "Asset" },
      { value: "impact", label: "Impact" },
    ],
  },
  compliance_architecture: {
    label: "Compliance Architecture",
    icon: Layers,
    nodeType: "compliance",
    defaultNodeSubTypes: [
      { value: "framework", label: "Framework" },
      { value: "control", label: "Control" },
      { value: "policy", label: "Policy" },
      { value: "regulation", label: "Regulation" },
      { value: "standard", label: "Standard" },
      { value: "evidence", label: "Evidence" },
    ],
  },
  incident_response: {
    label: "Incident Response",
    icon: ShieldAlert,
    nodeType: "generic",
    defaultNodeSubTypes: [
      { value: "process", label: "Process Step" },
      { value: "person", label: "Responder" },
      { value: "system", label: "System" },
      { value: "department", label: "Team" },
    ],
  },
  org_chart: {
    label: "Org Chart",
    icon: Users,
    nodeType: "generic",
    defaultNodeSubTypes: [
      { value: "person", label: "Person" },
      { value: "department", label: "Department" },
    ],
  },
  infrastructure: {
    label: "Infrastructure",
    icon: Server,
    nodeType: "generic",
    defaultNodeSubTypes: [
      { value: "server", label: "Server" },
      { value: "network", label: "Network" },
      { value: "system", label: "System" },
    ],
  },
  process_map: {
    label: "Process Map",
    icon: Cog,
    nodeType: "generic",
    defaultNodeSubTypes: [
      { value: "process", label: "Process" },
      { value: "person", label: "Person" },
      { value: "system", label: "System" },
      { value: "department", label: "Department" },
    ],
  },
};

const API_BASE = "/api/admin/diagrams";

function dbNodesToFlowNodes(dbNodes: DbDiagramNode[], diagramType: string): Node[] {
  const config = diagramTypeConfig[diagramType];
  const flowNodeType = config?.nodeType || "generic";
  return dbNodes.map((n) => ({
    id: n.id,
    type: flowNodeType,
    position: { x: n.positionX, y: n.positionY },
    data: {
      label: (n.data as any)?.label || "Node",
      nodeType: (n.data as any)?.nodeType || "default",
      ...((n.data as any) || {}),
    },
    ...(n.width ? { width: n.width } : {}),
    ...(n.height ? { height: n.height } : {}),
    ...(n.parentId ? { parentId: n.parentId } : {}),
  }));
}

function dbEdgesToFlowEdges(dbEdges: DbDiagramEdge[]): Edge[] {
  return dbEdges.map((e) => ({
    id: e.id,
    source: e.sourceNodeId,
    target: e.targetNodeId,
    type: e.type || "smoothstep",
    label: e.label || undefined,
    animated: e.animated || false,
    data: (e.data || {}) as Record<string, unknown>,
  }));
}

function flowNodesToDbNodes(nodes: Node[]): any[] {
  return nodes.map((n) => ({
    id: n.id,
    type: n.type || "generic",
    positionX: Math.round(n.position.x),
    positionY: Math.round(n.position.y),
    width: n.width ? Math.round(n.width) : null,
    height: n.height ? Math.round(n.height) : null,
    data: n.data || {},
    parentId: n.parentId || null,
  }));
}

function flowEdgesToDbEdges(edges: Edge[]): any[] {
  return edges.map((e) => ({
    id: e.id,
    sourceNodeId: e.source,
    targetNodeId: e.target,
    type: e.type || "smoothstep",
    label: e.label || null,
    data: e.data || {},
    animated: e.animated || false,
  }));
}

export default function AdminDiagramEditor() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showAddNode, setShowAddNode] = useState(false);
  const [newNodeLabel, setNewNodeLabel] = useState("");
  const [newNodeSubType, setNewNodeSubType] = useState("");
  const [newNodeDesc, setNewNodeDesc] = useState("");
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const diagramId = params.id;

  const {
    data: diagramData,
    isLoading,
    isError,
  } = useQuery<
    {
      nodes: DbDiagramNode[];
      edges: DbDiagramEdge[];
    } & Diagram
  >({
    queryKey: [API_BASE, diagramId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/${diagramId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load diagram");
      return res.json();
    },
    enabled: !!diagramId,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) => {
      return apiRequest("PUT", `${API_BASE}/${diagramId}/graph`, {
        nodes: flowNodesToDbNodes(nodes),
        edges: flowEdgesToDbEdges(edges),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_BASE, diagramId] });
    },
  });

  useEffect(() => {
    if (diagramData) {
      document.title = `${diagramData.name} - Platform Diagram Studio - Halogate Admin`;
    }
  }, [diagramData]);

  const config = diagramData ? diagramTypeConfig[diagramData.type] : null;

  const initialNodes = useMemo(() => {
    if (!diagramData?.nodes || !diagramData.type) return [];
    return dbNodesToFlowNodes(diagramData.nodes, diagramData.type);
  }, [diagramData]);

  const initialEdges = useMemo(() => {
    if (!diagramData?.edges) return [];
    return dbEdgesToFlowEdges(diagramData.edges);
  }, [diagramData]);

  const handleSave = useCallback(
    (nodes: Node[], edges: Edge[]) => {
      saveMutation.mutate({ nodes, edges });
    },
    [saveMutation],
  );

  const handleAddNode = useCallback(() => {
    setNewNodeLabel("");
    setNewNodeSubType(config?.defaultNodeSubTypes[0]?.value || "default");
    setNewNodeDesc("");
    setShowAddNode(true);
  }, [config]);

  const handleCreateNode = useCallback(() => {
    if (!newNodeLabel.trim() || !diagramData) return;

    const nodeId = `node_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const existingNodes = diagramData.nodes || [];
    const maxX =
      existingNodes.length > 0 ? Math.max(...existingNodes.map((n) => n.positionX)) + 250 : 100;
    const midY =
      existingNodes.length > 0
        ? existingNodes.reduce((sum, n) => sum + n.positionY, 0) / existingNodes.length
        : 200;

    const newNode: DbDiagramNode = {
      id: nodeId,
      diagramId: diagramId!,
      type: config?.nodeType || "generic",
      positionX: maxX,
      positionY: Math.round(midY),
      width: null,
      height: null,
      data: {
        label: newNodeLabel,
        nodeType: newNodeSubType || "default",
        description: newNodeDesc || undefined,
      },
      parentId: null,
      createdAt: new Date(),
    };

    queryClient.setQueryData([API_BASE, diagramId], (old: any) => ({
      ...old,
      nodes: [...(old?.nodes || []), newNode],
    }));

    setShowAddNode(false);
    toast({ title: "Node added", description: "Don't forget to save your changes." });
  }, [newNodeLabel, newNodeSubType, newNodeDesc, diagramData, diagramId, config, toast]);

  const handleDownloadPdf = useCallback(async () => {
    if (!diagramId) return;
    setIsExportingPdf(true);
    try {
      const response = await fetch(`/api/admin/diagrams/${diagramId}/pdf`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to generate PDF");
      const hash = response.headers.get("X-Evidence-Hash") || "N/A";
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${diagramData?.name || "diagram"}-evidence.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast({
        title: "PDF Downloaded",
        description: `Evidence hash (SHA-256):${hash.substring(0, 16)}...${hash.substring(hash.length - 8)}`,
      });
    } catch (error: any) {
      toast({ title: "Export failed", description: error.message, variant: "destructive" });
    } finally {
      setIsExportingPdf(false);
    }
  }, [diagramId, diagramData, toast]);

  if (isLoading) {
    return (
      <div className="flex flex-col h-full p-6 gap-4">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <Skeleton className="h-8 w-8" /> <Skeleton className="h-6 w-48" />{" "}
        </div>{" "}
        <Skeleton className="flex-1 rounded-lg" />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full gap-4"
        data-testid="admin-diagram-error"
      >
        {" "}
        <AlertTriangle className="h-10 w-10 text-amber-500" />{" "}
        <p className="text-muted-foreground font-medium">Failed to load diagram</p>{" "}
        <Button variant="outline" asChild data-testid="button-admin-back-to-hub">
          <Link href="/halogate-admin/diagrams">
            {" "}
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Platform Diagram Studio
          </Link>
        </Button>{" "}
      </div>
    );
  }

  if (!diagramData) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full gap-4"
        data-testid="admin-diagram-not-found"
      >
        {" "}
        <p className="text-muted-foreground">Diagram not found</p>{" "}
        <Button variant="outline" asChild data-testid="button-admin-back-to-hub">
          <Link href="/halogate-admin/diagrams">
            {" "}
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Platform Diagram Studio
          </Link>
        </Button>{" "}
      </div>
    );
  }

  const TypeIcon = config?.icon || Cog;

  return (
    <div className="flex flex-col" data-testid="admin-diagram-editor-page">
      {" "}
      <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-border bg-background">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <Button
            size="icon"
            variant="ghost"
            aria-label="Back to diagrams"
            asChild
            data-testid="button-admin-back-to-diagrams"
          >
            <Link href="/halogate-admin/diagrams">
              {" "}
              <ArrowLeft className="h-4 w-4" />{" "}
            </Link>
          </Button>{" "}
          <TypeIcon className="h-5 w-5 text-primary" />{" "}
          <div>
            {" "}
            <h1 className="text-sm font-semibold" data-testid="text-admin-diagram-name">
              {diagramData.name}
            </h1>{" "}
            <p className="text-xs text-muted-foreground">
              {config?.label || diagramData.type}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          {saveMutation.isPending && (
            <Badge variant="outline" className="text-amber-500 border-amber-500/30">
              {" "}
              <Loader2 className="h-3 w-3 mr-1 animate-spin" /> Saving...
            </Badge>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            data-testid="button-admin-download-pdf"
          >
            {" "}
            {isExportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
            ) : (
              <FileDown className="h-3.5 w-3.5 mr-1" />
            )}
            PDF
          </Button>{" "}
          <Badge variant="secondary" data-testid="badge-admin-diagram-type">
            {" "}
            {config?.label || diagramData.type}
          </Badge>{" "}
        </div>{" "}
      </div>{" "}
      <div className="relative" style={{ height: "calc(100vh - 14rem)" }}>
        {" "}
        <DiagramCanvas
          key={diagramId}
          initialNodes={initialNodes}
          initialEdges={initialEdges}
          nodeTypes={allNodeTypes}
          onSave={handleSave}
          title={diagramData.name}
          showToolbar={true}
          showMinimap={true}
          showControls={true}
          onAddNode={handleAddNode}
          addNodeLabel={`Add ${config?.defaultNodeSubTypes[0]?.label || "Node"}`}
        />{" "}
      </div>{" "}
      <Dialog open={showAddNode} onOpenChange={setShowAddNode}>
        {" "}
        <DialogContent className="sm:max-w-md" data-testid="dialog-admin-add-node">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Node</DialogTitle>{" "}
            <DialogDescription>Add a new element to your diagram.</DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-2">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Label</Label>{" "}
              <Input
                value={newNodeLabel}
                onChange={(e) => setNewNodeLabel(e.target.value)}
                placeholder="Enter node label..."
                data-testid="input-admin-node-label"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Type</Label>{" "}
              <Select value={newNodeSubType} onValueChange={setNewNodeSubType}>
                {" "}
                <SelectTrigger data-testid="select-admin-node-type">
                  {" "}
                  <SelectValue />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {(config?.defaultNodeSubTypes || []).map((st) => (
                    <SelectItem key={st.value} value={st.value}>
                      {" "}
                      {st.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Description (optional)</Label>{" "}
              <Textarea
                value={newNodeDesc}
                onChange={(e) => setNewNodeDesc(e.target.value)}
                placeholder="Brief description..."
                rows={2}
                data-testid="input-admin-node-description"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setShowAddNode(false)}
              data-testid="button-admin-cancel-add-node"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleCreateNode}
              disabled={!newNodeLabel.trim()}
              data-testid="button-admin-confirm-add-node"
            >
              {" "}
              <Plus className="h-4 w-4 mr-1" /> Add Node
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
