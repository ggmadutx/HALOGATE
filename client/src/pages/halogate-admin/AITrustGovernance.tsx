import AITrustDashboard from "@/components/ai/AITrustDashboard";
import { Shield } from "lucide-react";

export default function AITrustGovernance() {
  return (
    <div className="space-y-6" data-testid="page-admin-ai-trust-governance">
      {" "}
      <div className="flex items-center gap-3">
        {" "}
        <div className="p-2 rounded-md bg-primary/10 border border-primary/20">
          {" "}
          <Shield className="h-5 w-5 text-primary" />{" "}
        </div>{" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            AI Trust & Governance
          </h1>{" "}
          <p className="text-muted-foreground text-sm">
            Platform-wide AI agent oversight, risk posture
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <AITrustDashboard mode="admin" />{" "}
    </div>
  );
}
