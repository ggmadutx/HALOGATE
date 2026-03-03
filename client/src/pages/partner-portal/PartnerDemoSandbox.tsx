import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { DemoManagementDashboard } from "@/components/partner/DemoManagementDashboard";

export default function PartnerDemoSandbox() {
  return (
    <div className="space-y-6 p-6">
      {/* Header with back button */}
      <div className="flex items-start gap-4">
        <Button asChild variant="ghost" size="icon" data-testid="button-back">
          <Link href="/partners/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Demo Sandbox</h1>
          <p className="text-muted-foreground mt-2">
            Create full-featured demo environments with pre-loaded sample data for crypto, banking, and financial services industries. Share interactive demos with your prospects.
          </p>
        </div>
      </div>

      {/* Demo Management Dashboard */}
      <DemoManagementDashboard />
    </div>
  );
}
