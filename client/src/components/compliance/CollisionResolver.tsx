import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldAlert, ShieldCheck, Globe, Cpu, Layers, History, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CollisionResult {
  resolutions: string[];
  mandatoryProofs: string[];
  sovereign: {
    primaryProviderLocation: string;
    requiresSovereignVpc: boolean;
    requiresZkAdequacy: boolean;
  };
}

export default function CollisionResolver() {
  const [selected, setSelected] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: jurisdictions, isLoading } = useQuery<string[]>({
    queryKey: ["/api/jurisdiction-mesh/taxonomy/jurisdictions"],
  });

  const resolveMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await apiRequest("POST", "/api/jurisdiction-mesh/taxonomy/resolve", {
        jurisdictions: ids,
        orgProfileId: 1, // Default for demo/whitepaper context
      });
      return res.json() as Promise<CollisionResult>;
    },
    onSuccess: () => {
      toast({
        title: "Sovereign Mesh Resolved",
        description: "Autonomous reasoning trace captured in burn-in telemetry.",
      });
    },
  });

  const toggleJurisdiction = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleResolve = () => {
    if (selected.length === 0) {
      toast({
        title: "Selection Required",
        description: "Please select at least one jurisdiction to resolve.",
        variant: "destructive",
      });
      return;
    }
    resolveMutation.mutate(selected);
  };

  const result = resolveMutation.data;

  return (
    <Card className="border-primary/20 bg-background/50 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary" />
          Jurisdictional Collision Resolver
        </CardTitle>
        <CardDescription>
          Select jurisdictions to simulate autonomous "Sovereign Mesh" resolution.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground animate-pulse">Loading manifest...</p>
          ) : (
            jurisdictions?.map((j) => (
              <div
                key={j}
                className={`flex items-center space-x-2 p-3 rounded-lg border transition-all cursor-pointer ${
                  selected.includes(j)
                    ? "border-primary bg-primary/5 shadow-inner"
                    : "border-border hover:border-primary/50"
                }`}
                onClick={() => toggleJurisdiction(j)}
              >
                <Checkbox
                  checked={selected.includes(j)}
                  onCheckedChange={() => toggleJurisdiction(j)}
                />
                <label className="text-xs font-mono font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                  {j}
                </label>
              </div>
            ))
          )}
        </div>

        <Button
          className="w-full h-12 text-lg font-bold gap-2"
          onClick={handleResolve}
          disabled={resolveMutation.isPending || selected.length === 0}
        >
          {resolveMutation.isPending ? (
            <History className="w-5 h-5 animate-spin" />
          ) : (
            <Zap className="w-5 h-5" />
          )}
          {resolveMutation.isPending ? "RESOLVING CLASHES..." : "RESOLVE JURISDICTIONAL MESH"}
        </Button>

        {result && (
          <div className="space-y-6 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Resolution Alerts */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-orange-500" />
                Autonomous Resolutions
              </h4>
              <div className="bg-orange-500/5 border border-orange-500/20 rounded-lg p-4 space-y-2">
                {result.resolutions.length > 0 ? (
                  result.resolutions.map((r, i) => (
                    <p key={i} className="text-xs text-orange-200/80 leading-relaxed">
                      • {r}
                    </p>
                  ))
                ) : (
                  <div className="flex items-center gap-2 text-green-500">
                    <ShieldCheck className="w-4 h-4" />
                    <p className="text-xs font-medium">Direct Jurisdictional Alignment Confirmed</p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Proof Requirements */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold flex items-center gap-2 text-primary">
                  <Cpu className="w-4 h-4" />
                  Mandatory Proofs
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.mandatoryProofs.map((p) => (
                    <Badge
                      key={p}
                      variant="outline"
                      className="bg-primary/5 text-primary border-primary/20 px-3 py-1 font-mono text-[10px]"
                    >
                      {p}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Sovereign Infrastructure */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold flex items-center gap-2 text-cyan-400">
                  <Layers className="w-4 h-4" />
                  Infrastructure Logic
                </h4>
                <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-lg p-3 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground italic">Target Perimeter</span>
                    <span className="font-mono text-cyan-400">
                      {result.sovereign.primaryProviderLocation}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground italic">Isolated VPC Enclave</span>
                    <Badge
                      variant={result.sovereign.requiresSovereignVpc ? "default" : "secondary"}
                      className="text-[9px]"
                    >
                      {result.sovereign.requiresSovereignVpc ? "MANDATORY" : "OPTIONAL"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground italic">ZK-Adequacy Proofs</span>
                    <Badge
                      variant={result.sovereign.requiresZkAdequacy ? "default" : "secondary"}
                      className="text-[9px]"
                    >
                      {result.sovereign.requiresZkAdequacy ? "ENFORCED" : "DEFERRED"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
