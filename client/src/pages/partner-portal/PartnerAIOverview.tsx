import AITrustDashboard from "@/components/ai/AITrustDashboard";

export default function PartnerAIOverview() {
  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          AI Trust Overview
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          AI agent governance and trust metrics across your client portfolio
        </p>
      </div>
      <AITrustDashboard mode="partner" />
    </div>
  );
}
