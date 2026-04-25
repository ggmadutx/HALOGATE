import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import type { Integration } from "@shared/schema";

interface Connector {
  id: string;
  name: string;
  category: string;
  description: string;
  features: string[];
  status: "available" | "beta" | "planned";
  tier: string;
  logo_type?: string;
  subcategory?: string;
}

interface IntegrationConnectDialogProps {
  connector: Connector;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingIntegration?: Integration;
}

const VALID_TYPES = [
  "jira",
  "servicenow",
  "github",
  "etherscan",
  "polygonscan",
  "arbiscan",
] as const;

function resolveType(connectorId: string): string {
  if (VALID_TYPES.includes(connectorId as any)) return connectorId;
  return "jira";
}

const CLOUD_REGIONS = [
  { value: "us-east-1", label: "US East (N. Virginia)" },
  { value: "us-west-2", label: "US West (Oregon)" },
  { value: "eu-west-1", label: "EU (Ireland)" },
  { value: "eu-central-1", label: "EU (Frankfurt)" },
  { value: "ap-southeast-1", label: "Asia Pacific (Singapore)" },
  { value: "ap-northeast-1", label: "Asia Pacific (Tokyo)" },
];

type FieldLayout = "cloud" | "security" | "blockchain" | "communication" | "default";

function getFieldLayout(connector: Connector): FieldLayout {
  const id = connector.id.toLowerCase();
  const cat = connector.category.toLowerCase();

  if (
    cat === "cloud_infrastructure" ||
    id.startsWith("aws") ||
    id.startsWith("azure") ||
    id.startsWith("gcp")
  ) {
    return "cloud";
  }
  if (
    cat === "security_compliance" ||
    [
      "okta",
      "auth0",
      "crowdstrike",
      "sentinelone",
      "splunk",
      "palo_alto",
      "zscaler",
      "fortinet",
      "cloudflare",
    ].includes(id)
  ) {
    return "security";
  }
  if (
    cat === "blockchain_web3" ||
    ["etherscan", "polygonscan", "arbiscan", "chainalysis"].includes(id)
  ) {
    return "blockchain";
  }
  if (cat === "communication" || ["slack", "teams", "microsoft_teams", "zoom"].includes(id)) {
    return "communication";
  }
  return "default";
}

export function IntegrationConnectDialog({
  connector,
  open,
  onOpenChange,
  existingIntegration,
}: IntegrationConnectDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [apiKey, setApiKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [instanceUrl, setInstanceUrl] = useState("");
  const [region, setRegion] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [testResult, setTestResult] = useState<"success" | "failed" | null>(null);

  const layout = getFieldLayout(connector);

  useEffect(() => {
    if (open && existingIntegration) {
      const cfg = (existingIntegration.config as Record<string, any>) || {};
      setApiKey(cfg.apiKey || "");
      setSecretKey(cfg.secretKey || "");
      setInstanceUrl(cfg.instanceUrl || cfg.url || "");
      setRegion(cfg.region || "");
      setWebhookUrl(cfg.webhookUrl || "");
    } else if (open) {
      setApiKey("");
      setSecretKey("");
      setInstanceUrl("");
      setRegion("");
      setWebhookUrl("");
    }
    setTestResult(null);
  }, [open, existingIntegration]);

  const buildConfig = () => {
    const config: Record<string, string> = {};
    if (apiKey) config.apiKey = apiKey;
    if (secretKey) config.secretKey = secretKey;
    if (instanceUrl) config.instanceUrl = instanceUrl;
    if (region) config.region = region;
    if (webhookUrl) config.webhookUrl = webhookUrl;
    return config;
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (existingIntegration) {
        return apiRequest(`/api/integrations/${existingIntegration.id}`, {
          method: "PATCH",
          body: JSON.stringify({ config: buildConfig() }),
        });
      }
      return apiRequest("/api/integrations", {
        method: "POST",
        body: JSON.stringify({
          type: resolveType(connector.id),
          name: connector.name,
          connectorId: connector.id,
          category: connector.category,
          config: buildConfig(),
          status: "disconnected",
        }),
      });
    },
    onSuccess: async (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({
        title: existingIntegration ? "Integration updated" : "Integration saved",
        description: `${connector.name} has been configured.`,
      });
      const integrationId = data?.id || existingIntegration?.id;
      if (integrationId) {
        testMutation.mutate(integrationId);
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save integration.", variant: "destructive" });
    },
  });

  const testMutation = useMutation({
    mutationFn: async (integrationId: string) => {
      return apiRequest(`/api/integrations/${integrationId}/test`, { method: "POST" });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      if (data?.success) {
        setTestResult("success");
        toast({
          title: "Connection successful",
          description: data.message || "Integration is working.",
        });
      } else {
        setTestResult("failed");
        toast({
          title: "Connection test failed",
          description: data?.message || "Could not connect.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      setTestResult("failed");
      toast({
        title: "Test error",
        description: "Failed to test the connection.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!apiKey.trim()) {
      toast({
        title: "Validation error",
        description: "API Key is required.",
        variant: "destructive",
      });
      return;
    }
    saveMutation.mutate();
  };

  const handleTestOnly = () => {
    if (existingIntegration?.id) {
      testMutation.mutate(existingIntegration.id);
    }
  };

  const isSaving = saveMutation.isPending;
  const isTesting = testMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">
            {existingIntegration ? "Configure" : "Connect"} {connector.name}
          </DialogTitle>
          <DialogDescription data-testid="text-dialog-description">
            {connector.description}
          </DialogDescription>
          <div className="flex items-center gap-2 pt-1">
            <Badge variant="outline" className="text-xs">
              {connector.category.replace(/_/g, " ")}
            </Badge>
            {connector.features.slice(0, 3).map((f, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {f}
              </Badge>
            ))}
          </div>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="connect-api-key">
              {layout === "cloud" ? "Access Key / API Key" : "API Key / Token"}
            </Label>
            <Input
              id="connect-api-key"
              type="password"
              placeholder="Enter your API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              data-testid="input-api-key"
            />
          </div>

          {layout === "cloud" && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="connect-secret-key">Secret Key</Label>
                <Input
                  id="connect-secret-key"
                  type="password"
                  placeholder="Enter your secret key"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  data-testid="input-secret-key"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="connect-region">Region</Label>
                <Select value={region} onValueChange={setRegion}>
                  <SelectTrigger data-testid="select-region">
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLOUD_REGIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {(layout === "security" || layout === "default") && (
            <div className="grid gap-2">
              <Label htmlFor="connect-instance-url">
                Instance URL {layout === "default" ? "(optional)" : ""}
              </Label>
              <Input
                id="connect-instance-url"
                placeholder={`https://your-instance.example.com`}
                value={instanceUrl}
                onChange={(e) => setInstanceUrl(e.target.value)}
                data-testid="input-instance-url"
              />
            </div>
          )}

          {layout === "communication" && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="connect-webhook-url">Webhook URL (optional)</Label>
                <Input
                  id="connect-webhook-url"
                  placeholder="https://hooks.example.com/webhook"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  data-testid="input-webhook-url"
                />
              </div>
            </>
          )}

          {testResult && (
            <div
              className={`flex items-center gap-2 text-sm ${testResult === "success" ? "text-green-600" : "text-destructive"}`}
              data-testid="text-test-result"
            >
              {testResult === "success" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              {testResult === "success" ? "Connection verified" : "Connection test failed"}
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {existingIntegration && (
            <Button
              variant="outline"
              onClick={handleTestOnly}
              disabled={isTesting}
              data-testid="button-test-connection"
            >
              {isTesting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Test Connection
            </Button>
          )}
          <div className="flex gap-2 ml-auto">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving || isTesting} data-testid="button-save">
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {existingIntegration ? "Update" : "Save & Test"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
