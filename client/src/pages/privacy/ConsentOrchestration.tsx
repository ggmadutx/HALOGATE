import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { Cookie, Palette, Users, TrendingUp, Shield, CheckCircle2, BarChart3 } from "lucide-react";

type CookieCategory = {
  id: string;
  categoryType: string;
};

type ConsentRecord = {
  id: string;
  status: string;
};

type ConsentPreference = {
  id: string;
  marketingEmail: boolean;
  marketingSms: boolean;
  marketingPush: boolean;
  thirdPartySharing: boolean;
};

export default function ConsentOrchestration() {
  const [, setLocation] = useLocation();

  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery<CookieCategory[]>({
    queryKey: ["/api/cookie-categories"],
  });

  const {
    data: records,
    isLoading: recordsLoading,
    isError: recordsError,
  } = useQuery<ConsentRecord[]>({
    queryKey: ["/api/consent-records"],
  });

  const {
    data: preferences,
    isLoading: preferencesLoading,
    isError: preferencesError,
  } = useQuery<ConsentPreference[]>({
    queryKey: ["/api/consent-preferences"],
  });

  const stats = {
    totalCategories: categories?.length || 0,
    totalRecords: records?.length || 0,
    totalPreferences: preferences?.length || 0,
    grantedRecords: records?.filter((r) => r.status === "granted").length || 0,
    optedInPrefs:
      preferences?.filter((p) => p.marketingEmail || p.marketingSms || p.marketingPush).length || 0,
    thirdPartyEnabled: preferences?.filter((p) => p.thirdPartySharing).length || 0,
  };

  const consentRate =
    stats.totalRecords > 0 ? Math.round((stats.grantedRecords / stats.totalRecords) * 100) : 0;

  const isLoading = categoriesLoading || recordsLoading || preferencesLoading;

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        {isLoading ? (
          <>
            {" "}
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                {" "}
                <CardHeader className="pb-2">
                  {" "}
                  <Skeleton className="h-4 w-24" />{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Skeleton className="h-8 w-16" />{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </>
        ) : (
          <>
            {" "}
            <Card data-testid="card-consent-rate">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Consent Rate</CardTitle>{" "}
                <TrendingUp className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">{consentRate}%</div>{" "}
                <p className="text-xs text-muted-foreground">
                  {" "}
                  {stats.grantedRecords} of {stats.totalRecords} granted
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-cookie-categories">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Cookie Categories</CardTitle>{" "}
                <Cookie className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">{stats.totalCategories}</div>{" "}
                <p className="text-xs text-muted-foreground"> Configured categories</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-user-preferences">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">User Preferences</CardTitle>{" "}
                <Users className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">{stats.totalPreferences}</div>{" "}
                <p className="text-xs text-muted-foreground">
                  {" "}
                  {stats.optedInPrefs} opted into marketing
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-data-sharing">
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Data Sharing</CardTitle>{" "}
                <Shield className="h-4 w-4 text-muted-foreground" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold">{stats.thirdPartyEnabled}</div>{" "}
                <p className="text-xs text-muted-foreground"> Third-party sharing enabled</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </>
        )}
      </div>{" "}
      <div className="grid gap-6 md:grid-cols-3">
        {" "}
        <Card
          className="cursor-pointer hover-elevate"
          onClick={() => setLocation("/consent-hub?tab=records")}
          data-testid="card-goto-collection"
        >
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                {" "}
                <Cookie className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <CardTitle className="text-base">Cookie Consent</CardTitle>{" "}
                <CardDescription>Manage cookie categories and consent records</CardDescription>{" "}
              </div>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-primary" />{" "}
              <span>GDPR & ePrivacy compliant</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card
          className="cursor-pointer hover-elevate"
          onClick={() => setLocation("/consent-hub?tab=platform")}
          data-testid="card-goto-platform"
        >
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                {" "}
                <Palette className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <CardTitle className="text-base">Banner Configuration</CardTitle>{" "}
                <CardDescription>Design and deploy consent banners</CardDescription>{" "}
              </div>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-primary" />{" "}
              <span>Customizable look and feel</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card
          className="cursor-pointer hover-elevate"
          onClick={() => setLocation("/consent-hub?tab=preferences")}
          data-testid="card-goto-preferences"
        >
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                {" "}
                <Users className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <CardTitle className="text-base">User Preferences</CardTitle>{" "}
                <CardDescription>Manage individual consent preferences</CardDescription>{" "}
              </div>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {" "}
              <CheckCircle2 className="h-4 w-4 text-primary" />{" "}
              <span>Marketing, cookies, sharing</span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}

export function ConsentOrchestrationContent() {
  return <ConsentOrchestration />;
}
