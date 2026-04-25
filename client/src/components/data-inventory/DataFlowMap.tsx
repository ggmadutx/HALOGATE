import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { Plus, Database, Cloud, Server, Globe, ArrowRight, Info } from "lucide-react";
import type { DataFlowConnection, InsertDataFlowConnection } from "@shared/schema";
import { insertDataFlowConnectionSchema } from "@shared/schema";

const NODE_COLORS = {
  source: { fill: "hsl(var(--chart-1))", stroke: "hsl(var(--chart-1))" },
  processing: { fill: "hsl(var(--chart-2))", stroke: "hsl(var(--chart-2))" },
  storage: { fill: "hsl(var(--chart-3))", stroke: "hsl(var(--chart-3))" },
  destination: { fill: "hsl(var(--chart-4))", stroke: "hsl(var(--chart-4))" },
};

const FLOW_COLORS = {
  collection: "#64FFDA",
  processing: "#8892B0",
  storage: "#FFD93D",
  transfer: "#FF6B6B",
};

interface NodePosition {
  x: number;
  y: number;
  type: "source" | "processing" | "storage" | "destination";
  name: string;
  id: string;
}

export function DataFlowMap() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<DataFlowConnection | null>(null);
  const { toast } = useToast();

  const { data: connections, isLoading } = useQuery<DataFlowConnection[]>({
    queryKey: ["/api/data-flow"],
  });

  const form = useForm<InsertDataFlowConnection>({
    resolver: zodResolver(insertDataFlowConnectionSchema),
    defaultValues: {
      sourceName: "",
      sourceType: "internal",
      targetName: "",
      destinationType: "internal",
      flowType: "collection",
      legalBasis: "",
      description: "",
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertDataFlowConnection) => {
      return apiRequest("POST", "/api/data-flow", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-flow"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "Connection Added",
        description: "The data flow connection has been added.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add data flow connection.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/data-flow/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-flow"] });
      setSelectedNode(null);
      toast({
        title: "Connection Deleted",
        description: "The data flow connection has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete data flow connection.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertDataFlowConnection) => {
    createMutation.mutate(data);
  };

  const buildNodes = (): NodePosition[] => {
    if (!connections || connections.length === 0) return [];

    const nodes: NodePosition[] = [];
    const nodeMap = new Map<string, NodePosition>();
    const svgWidth = 800;
    const svgHeight = 400;

    connections.forEach((conn, idx) => {
      const sourceKey = `source-${conn.sourceName}`;
      if (!nodeMap.has(sourceKey)) {
        const nodeType = conn.flowType === "collection" ? "source" : "processing";
        nodeMap.set(sourceKey, {
          id: sourceKey,
          x: 80,
          y: 60 + ((nodeMap.size * 70) % (svgHeight - 120)),
          type: nodeType,
          name: conn.sourceName,
        });
      }

      const targetKey = `target-${conn.targetName}`;
      if (!nodeMap.has(targetKey)) {
        const nodeType =
          conn.flowType === "storage"
            ? "storage"
            : conn.flowType === "transfer"
              ? "destination"
              : "processing";
        nodeMap.set(targetKey, {
          id: targetKey,
          x: svgWidth - 180,
          y: 60 + ((nodeMap.size * 70) % (svgHeight - 120)),
          type: nodeType,
          name: conn.targetName,
        });
      }
    });

    const sourceNodes = Array.from(nodeMap.values()).filter((n) => n.id.startsWith("source-"));
    const targetNodes = Array.from(nodeMap.values()).filter((n) => n.id.startsWith("target-"));

    sourceNodes.forEach((node, idx) => {
      node.y = 60 + idx * 80;
    });

    targetNodes.forEach((node, idx) => {
      node.y = 60 + idx * 80;
    });

    return Array.from(nodeMap.values());
  };

  const nodes = buildNodes();

  const getNodeByName = (name: string, prefix: string) => {
    return nodes.find((n) => n.id === `${prefix}-${name}`);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case "source":
        return <Database className="h-4 w-4" />;
      case "processing":
        return <Server className="h-4 w-4" />;
      case "storage":
        return <Cloud className="h-4 w-4" />;
      case "destination":
        return <Globe className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Data Flow Visualization</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Visualize how personal data flows through your systems
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() =>
                toast({
                  title: "Adding connection",
                  description: "Define a new data flow connection",
                })
              }
              data-testid="button-add-flow-connection"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Connection
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Data Flow Connection</DialogTitle>
              <DialogDescription>
                Define a new data flow between systems or entities
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="sourceName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Source Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., User Portal"
                            {...field}
                            data-testid="input-source-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sourceType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Source Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-source-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="internal">Internal System</SelectItem>
                            <SelectItem value="external">External System</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex items-center justify-center py-2">
                  <ArrowRight className="h-6 w-6 text-muted-foreground" />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="targetName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Analytics DB"
                            {...field}
                            data-testid="input-target-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="destinationType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Destination Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-destination-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="internal">Internal System</SelectItem>
                            <SelectItem value="external">External (Third Party)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="flowType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Flow Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-flow-type">
                              <SelectValue placeholder="Select flow type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="collection">Collection</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="storage">Storage</SelectItem>
                            <SelectItem value="transfer">Transfer</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="legalBasis"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Legal Basis</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Consent, Contract"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-legal-basis"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Brief description of the data flow"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddDialogOpen(false);
                      toast({ title: "Cancelled", description: "Data flow connection cancelled" });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-submit-connection"
                  >
                    {createMutation.isPending ? "Adding..." : "Add Connection"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Flow Map</CardTitle>
          <CardDescription>Click on connections to view details</CardDescription>
        </CardHeader>
        <CardContent>
          {!connections || connections.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No data flow connections defined</p>
              <p className="text-sm mt-1">Add connections to visualize your data flows</p>
            </div>
          ) : (
            <div className="relative overflow-x-auto">
              <svg
                width="100%"
                height="400"
                viewBox="0 0 800 400"
                className="min-w-[600px]"
                data-testid="svg-data-flow-map"
              >
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="10"
                    markerHeight="7"
                    refX="9"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 3.5, 0 7" fill="#64FFDA" />
                  </marker>
                </defs>

                {connections.map((conn, idx) => {
                  const sourceNode = getNodeByName(conn.sourceName, "source");
                  const targetNode = getNodeByName(conn.targetName, "target");

                  if (!sourceNode || !targetNode) return null;

                  const flowColor =
                    FLOW_COLORS[conn.flowType as keyof typeof FLOW_COLORS] ||
                    FLOW_COLORS.collection;

                  return (
                    <g key={conn.id} data-testid={`flow-connection-${conn.id}`}>
                      <line
                        x1={sourceNode.x + 60}
                        y1={sourceNode.y + 20}
                        x2={targetNode.x}
                        y2={targetNode.y + 20}
                        stroke={flowColor}
                        strokeWidth="2"
                        strokeDasharray={conn.isActive ? "none" : "5,5"}
                        markerEnd="url(#arrowhead)"
                        className="cursor-pointer hover:stroke-[3]"
                        onClick={() => setSelectedNode(conn)}
                      />
                    </g>
                  );
                })}

                {nodes.map((node) => (
                  <g key={node.id} data-testid={`flow-node-${node.id}`}>
                    <rect
                      x={node.x}
                      y={node.y}
                      width="120"
                      height="40"
                      rx="6"
                      fill="hsl(var(--card))"
                      stroke={NODE_COLORS[node.type].stroke}
                      strokeWidth="2"
                      className="cursor-pointer"
                    />
                    <text
                      x={node.x + 60}
                      y={node.y + 25}
                      textAnchor="middle"
                      fill="hsl(var(--card-foreground))"
                      fontSize="12"
                      fontWeight="500"
                      className="pointer-events-none"
                    >
                      {node.name.length > 14 ? node.name.slice(0, 12) + "..." : node.name}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4" />
            Legend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-1 rounded"
                style={{ backgroundColor: FLOW_COLORS.collection }}
              />
              <span className="text-sm text-muted-foreground">Collection</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-1 rounded"
                style={{ backgroundColor: FLOW_COLORS.processing }}
              />
              <span className="text-sm text-muted-foreground">Processing</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 rounded" style={{ backgroundColor: FLOW_COLORS.storage }} />
              <span className="text-sm text-muted-foreground">Storage</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 rounded" style={{ backgroundColor: FLOW_COLORS.transfer }} />
              <span className="text-sm text-muted-foreground">Transfer</span>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <div className="w-4 h-0.5 border-t-2 border-dashed border-muted-foreground" />
              <span className="text-sm text-muted-foreground">Inactive</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Connection Details</DialogTitle>
            <DialogDescription>
              {selectedNode?.sourceName} to {selectedNode?.targetName}
            </DialogDescription>
          </DialogHeader>
          {selectedNode && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground block mb-1">Source</span>
                  <span className="font-medium">{selectedNode.sourceName}</span>
                  <Badge variant="outline" className="ml-2">
                    {selectedNode.sourceType}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Target</span>
                  <span className="font-medium">{selectedNode.targetName}</span>
                  <Badge variant="outline" className="ml-2">
                    {selectedNode.destinationType}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Flow Type</span>
                  <Badge
                    style={{
                      backgroundColor:
                        FLOW_COLORS[selectedNode.flowType as keyof typeof FLOW_COLORS],
                      color: "#000",
                    }}
                  >
                    {selectedNode.flowType}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Status</span>
                  <Badge variant={selectedNode.isActive ? "default" : "secondary"}>
                    {selectedNode.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                {selectedNode.legalBasis && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground block mb-1">Legal Basis</span>
                    <span>{selectedNode.legalBasis}</span>
                  </div>
                )}
                {selectedNode.description && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground block mb-1">Description</span>
                    <span>{selectedNode.description}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedNode(null);
                    toast({ title: "Closed", description: "Connection details closed" });
                  }}
                >
                  Close
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    deleteMutation.mutate(selectedNode.id);
                    toast({
                      title: "Deleting connection",
                      description: "The data flow connection is being deleted",
                    });
                  }}
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-connection"
                >
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
