import RCSAControlsDashboard from "@/components/compliance/RCSAControlsDashboard";
import { useAuth } from "@/hooks/use-auth";

export default function RCSAControlsDashboardPage() {
  const { user } = useAuth();
  const orgProfileId = (user as any)?.orgProfileId || (user as any)?.activeOrgId || "";

  if (!orgProfileId) {
    return (
      <div
        className="flex items-center justify-center p-8 text-muted-foreground"
        data-testid="text-no-org"
      >
        {" "}
        No organization profile found. Please complete onboarding first.
      </div>
    );
  }

  return <RCSAControlsDashboard orgProfileId={orgProfileId} />;
}
