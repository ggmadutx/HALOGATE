import { useCallback, useRef, useState } from "react";
import {
  ReactFlow,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Node,
  Edge,
  Panel,
  ReactFlowInstance,
  NodeTypes,
  EdgeTypes,
  OnConnect,
  type NodeChange,
  type EdgeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Save,
  Download,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Plus,
  Trash2,
  Lock,
  Unlock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DiagramCanvasProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  nodeTypes?: NodeTypes;
  edgeTypes?: EdgeTypes;
  onSave?: (nodes: Node[], edges: Edge[]) => void;
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  title?: string;
  readOnly?: boolean;
  className?: string;
  showMinimap?: boolean;
  showControls?: boolean;
  showToolbar?: boolean;
  toolbarExtra?: React.ReactNode;
  onAddNode?: () => void;
  addNodeLabel?: string;
}

export function DiagramCanvas({
  initialNodes = [],
  initialEdges = [],
  nodeTypes,
  edgeTypes,
  onSave,
  onNodesChange: onNodesChangeProp,
  onEdgesChange: onEdgesChangeProp,
  title,
  readOnly = false,
  className = "",
  showMinimap = true,
  showControls = true,
  showToolbar = true,
  toolbarExtra,
  onAddNode,
  addNodeLabel = "Add Node",
}: DiagramCanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isLocked, setIsLocked] = useState(readOnly);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const reactFlowInstance = useRef<ReactFlowInstance | null>(null);
  const { toast } = useToast();

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      if (isLocked) return;
      onNodesChange(changes);
      setHasUnsavedChanges(true);
    },
    [isLocked, onNodesChange],
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      if (isLocked) return;
      onEdgesChange(changes);
      setHasUnsavedChanges(true);
    },
    [isLocked, onEdgesChange],
  );

  const onConnect: OnConnect = useCallback(
    (params: Connection) => {
      if (isLocked) return;
      setEdges((eds) => addEdge({ ...params, animated: true, type: "smoothstep" }, eds));
      setHasUnsavedChanges(true);
    },
    [isLocked, setEdges],
  );

  const handleSave = useCallback(() => {
    if (onSave) {
      onSave(nodes, edges);
      setHasUnsavedChanges(false);
      toast({ title: "Diagram saved", description: "Your changes have been saved." });
    }
  }, [nodes, edges, onSave, toast]);

  const handleExport = useCallback(() => {
    if (!reactFlowInstance.current) return;
    const flow = reactFlowInstance.current.toObject();
    const json = JSON.stringify(flow, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title || "diagram"}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: "Diagram exported as JSON." });
  }, [title, toast]);

  const handleFitView = useCallback(() => {
    reactFlowInstance.current?.fitView({ padding: 0.2 });
  }, []);

  const handleDeleteSelected = useCallback(() => {
    if (isLocked) return;
    setNodes((nds) => nds.filter((n) => !n.selected));
    setEdges((eds) => eds.filter((e) => !e.selected));
    setHasUnsavedChanges(true);
  }, [isLocked, setNodes, setEdges]);

  return (
    <div className={`relative h-full w-full ${className}`} data-testid="diagram-canvas">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onInit={(instance) => {
          reactFlowInstance.current = instance;
        }}
        fitView
        nodesDraggable={!isLocked}
        nodesConnectable={!isLocked}
        elementsSelectable={!isLocked}
        deleteKeyCode={isLocked ? null : "Delete"}
        className="bg-background"
        proOptions={{ hideAttribution: true }}
      >
        {showControls && <Controls showInteractive={false} />}
        {showMinimap && (
          <MiniMap
            className="!bg-muted/50 !border-border"
            nodeColor="hsl(var(--primary))"
            maskColor="hsl(var(--background) / 0.7)"
          />
        )}
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} className="!bg-background" />

        {showToolbar && (
          <Panel position="top-right" className="flex items-center gap-1 flex-wrap">
            {title && (
              <Badge variant="secondary" className="mr-2" data-testid="diagram-title-badge">
                {title}
              </Badge>
            )}
            {hasUnsavedChanges && (
              <Badge variant="outline" className="mr-2 text-amber-500 border-amber-500/30">
                Unsaved
              </Badge>
            )}
            {onAddNode && !isLocked && (
              <Button size="sm" variant="outline" onClick={onAddNode} data-testid="button-add-node">
                <Plus className="h-3.5 w-3.5 mr-1" />
                {addNodeLabel}
              </Button>
            )}
            {!isLocked && (
              <Button
                size="icon"
                variant="ghost"
                onClick={handleDeleteSelected}
                data-testid="button-delete-selected"
                aria-label="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsLocked(!isLocked)}
              data-testid="button-toggle-lock"
            >
              {isLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleFitView}
              data-testid="button-fit-view"
              aria-label="Maximize"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Button>
            {onSave && !isLocked && (
              <Button
                size="sm"
                variant="default"
                onClick={handleSave}
                data-testid="button-save-diagram"
              >
                <Save className="h-3.5 w-3.5 mr-1" />
                Save
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={handleExport}
              data-testid="button-export-diagram"
              aria-label="Download"
            >
              <Download className="h-3.5 w-3.5" />
            </Button>
            {toolbarExtra}
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}
