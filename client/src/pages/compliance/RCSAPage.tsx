import { useAuth } from "@/hooks/use-auth";
import RCSAControlsDashboard from "@/components/compliance/RCSAControlsDashboard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export default function RCSAPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="rcsa-page-loading">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {" "}
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (!user?.orgProfileId) {
    return (
      <div className="space-y-6" data-testid="rcsa-page-no-org">
        {" "}
        <Breadcrumb>
          {" "}
          <BreadcrumbList>
            {" "}
            <BreadcrumbItem>
              {" "}
              <BreadcrumbLink asChild>
                <Link href="/dashboard">Dashboard</Link>
              </BreadcrumbLink>{" "}
            </BreadcrumbItem>{" "}
            <BreadcrumbSeparator />{" "}
            <BreadcrumbItem>
              {" "}
              <BreadcrumbPage>RCSA Controls</BreadcrumbPage>{" "}
            </BreadcrumbItem>{" "}
          </BreadcrumbList>{" "}
        </Breadcrumb>{" "}
        <Card>
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
            {" "}
            <AlertTriangle className="h-12 w-12 text-yellow-500" />{" "}
            <div className="text-center">
              {" "}
              <h3 className="font-semibold text-lg">Organization Required</h3>{" "}
              <p className="text-muted-foreground text-sm">
                Please complete your organization profile to
              </p>{" "}
            </div>{" "}
            <Link href="/lifecycle/onboarding">
              {" "}
              <span
                className="text-primary hover:underline cursor-pointer"
                data-testid="link-complete-onboarding"
              >
                {" "}
                Complete Onboarding
              </span>{" "}
            </Link>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="rcsa-page">
      {" "}
      <Breadcrumb>
        {" "}
        <BreadcrumbList>
          {" "}
          <BreadcrumbItem>
            {" "}
            <BreadcrumbLink asChild>
              <Link href="/dashboard">Dashboard</Link>
            </BreadcrumbLink>{" "}
          </BreadcrumbItem>{" "}
          <BreadcrumbSeparator />{" "}
          <BreadcrumbItem>
            {" "}
            <BreadcrumbPage>RCSA Controls</BreadcrumbPage>{" "}
          </BreadcrumbItem>{" "}
        </BreadcrumbList>{" "}
      </Breadcrumb>{" "}
      <div className="flex items-center gap-3">
        {" "}
        <ShieldCheck className="h-8 w-8 text-primary" />{" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            {" "}
            RCSA Controls
          </h1>{" "}
          <p className="text-muted-foreground">Risk Control Self-Assessment management</p>{" "}
        </div>{" "}
      </div>{" "}
      <RCSAControlsDashboard orgProfileId={user.orgProfileId} />{" "}
    </div>
  );
}
