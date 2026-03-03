import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Blocks,
  Check, 
  XCircle, 
  AlertTriangle,
  Settings,
  RefreshCw,
  Trash2,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Integration } from "@shared/schema";
import { SiEthereum } from "react-icons/si";

interface BlockchainExplorerCardProps {
  integration?: Integration;
  type: "etherscan" | "polygonscan" | "arbiscan";
  name: string;
  description: string;
  explorerUrl: string;
}

const explorerIcons: Record<string, React.ReactNode> = {
  etherscan: <SiEthereum className="h-6 w-6" />,
  polygonscan: <Blocks className="h-6 w-6" />,
  arbiscan: <Blocks className="h-6 w-6" />,
};

const statusStyles: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
  connected: { variant: "default", icon: <Check className="h-3 w-3 mr-1" /> },
  disconnected: { variant: "secondary", icon: <XCircle className="h-3 w-3 mr-1" /> },
  error: { variant: "destructive", icon: <AlertTriangle className="h-3 w-3 mr-1" /> },
};

export function BlockchainExplorerCard({ integration, type, name, description, explorerUrl }: BlockchainExplorerCardProps) {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [apiKey, setApiKey] = useState((integration?.config as any)?.apiKey || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/integrations", {
        method: "POST",
        body: JSON.stringify({
          type,
          name,
          config: { apiKey },
          status: "disconnected",
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({ title: "Integration created", description: `${name} has been configured.` });
      setIsConfigOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create integration.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/integrations/${integration?.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          config: { apiKey },
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({ title: "Integration updated", description: `${name} configuration has been updated.` });
      setIsConfigOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update integration.", variant: "destructive" });
    },
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest(`/api/integrations/${integration?.id}/test`, { method: "POST" });
      return res;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      if (data.success) {
        toast({ title: "Connection successful", description: data.message });
      } else {
        toast({ title: "Connection failed", description: data.message, variant: "destructive" });
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to test connection.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/integrations/${integration?.id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({ title: "Integration removed", description: `${name} has been disconnected.` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to remove integration.", variant: "destructive" });
    },
  });

  const handleSave = () => {
    if (integration) {
      updateMutation.mutate();
    } else {
      createMutation.mutate();
    }
  };

  const status = integration?.status || "disconnected";
  const statusStyle = statusStyles[status];

  return (
    <Card data-testid={`card-blockchain-${type}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            {explorerIcons[type]}
          </div>
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              {name}
              <a 
                href={explorerUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </CardTitle>
            <CardDescription className="text-sm">{description}</CardDescription>
          </div>
        </div>
        <Badge variant={statusStyle.variant} className="shrink-0">
          {statusStyle.icon}
          {status}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {integration?.lastSync && (
            <p className="text-xs text-muted-foreground">
              Last synced: {formatDistanceToNow(new Date(integration.lastSync), { addSuffix: true })}
            </p>
          )}
          {integration?.errorMessage && (
            <p className="text-xs text-destructive">{integration.errorMessage}</p>
          )}
          <div className="flex items-center gap-2 flex-wrap">
            <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" data-testid={`button-configure-${type}`}>
                  <Settings className="h-4 w-4 mr-2" />
                  Configure
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Configure {name}</DialogTitle>
                  <DialogDescription>
                    Enter your {name} API key to enable blockchain data lookups.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="apiKey">API Key</Label>
                    <Input 
                      id="apiKey" 
                      type="password"
                      placeholder="Enter your API key"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      data-testid={`input-${type}-apikey`}
                    />
                    <p className="text-xs text-muted-foreground">
                      Get your API key from{" "}
                      <a 
                        href={explorerUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        {name}
                      </a>
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsConfigOpen(false)}
                    data-testid={`button-cancel-${type}`}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSave}
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid={`button-save-${type}`}
                  >
                    {(createMutation.isPending || updateMutation.isPending) && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Save
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            {integration && (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => testMutation.mutate()}
                  disabled={testMutation.isPending}
                  data-testid={`button-test-${type}`}
                >
                  {testMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                  )}
                  Test Connection
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                  data-testid={`button-delete-${type}`}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
