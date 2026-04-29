import AITrustDashboard from "@/components/ai/AITrustDashboard";

export default function AITrustDashboardPage() {
 return (
 <div className="p-6 space-y-6"> <div> <h1 className="text-2xl font-semibold" data-testid="text-page-title"> AI Trust Dashboard
 </h1> <p className="text-muted-foreground">Monitor trust scores, agent compliance</p> </div> <AITrustDashboard mode="tenant" /> </div> );
}
