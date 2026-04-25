import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { User, Building2, Bell, Shield, Key } from "lucide-react";

interface PartnerProfile {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  website: string;
  tier: "Registered" | "Silver" | "Gold" | "Platinum";
  partnerCode: string;
  notifyOnClientActivity: boolean;
  notifyOnCommissionUpdates: boolean;
  notifyOnDealUpdates: boolean;
  twoFactorEnabled: boolean;
}

export default function PartnerSettings() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: profile, isLoading } = useQuery<PartnerProfile>({
    queryKey: ["/api/my-partner/profile"],
  });

  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<PartnerProfile>) => {
      const res = await apiRequest("PATCH", "/api/my-partner/profile", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-partner/profile"] });
      toast({ title: "Settings saved", description: "Your partner profile has been updated." });
    },
    onError: (error: any) => {
      toast({ title: "Failed to save", description: error.message, variant: "destructive" });
    },
  });

  const notifMutation = useMutation({
    mutationFn: async (data: Partial<PartnerProfile>) => {
      const res = await apiRequest("PATCH", "/api/my-partner/profile", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-partner/profile"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update notification setting",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleProfileSave = () => {
    const updates: Partial<PartnerProfile> = {};
    if (companyName.trim()) updates.companyName = companyName.trim();
    if (website.trim()) updates.website = website.trim();
    if (Object.keys(updates).length === 0) {
      toast({ title: "No changes to save" });
      return;
    }
    updateMutation.mutate(updates);
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Partner Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your partner profile and preferences
        </p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="h-4 w-4" /> Organisation Profile
          </CardTitle>
          <CardDescription>Update your company details visible to Halogate</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {profile?.tier || "Registered"} Partner
            </Badge>
            {profile?.partnerCode && (
              <span className="text-xs text-muted-foreground font-mono">
                Code: {profile.partnerCode}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                defaultValue={profile?.companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Corp"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                defaultValue={profile?.website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
              />
            </div>
          </div>
          <Button onClick={handleProfileSave} disabled={updateMutation.isPending} size="sm">
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" /> Account
          </CardTitle>
          <CardDescription>
            Your personal account linked to this partner organisation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <p className="text-sm text-foreground">
                {user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "—"}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <p className="text-sm text-foreground">{user?.email || "—"}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            To change your email or password, visit your account settings.
          </p>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4" /> Notifications
          </CardTitle>
          <CardDescription>Choose which events trigger email notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            {
              key: "notifyOnClientActivity" as const,
              label: "Client activity",
              description: "Alerts when client health scores change",
            },
            {
              key: "notifyOnCommissionUpdates" as const,
              label: "Commission updates",
              description: "When commissions are approved or paid",
            },
            {
              key: "notifyOnDealUpdates" as const,
              label: "Deal updates",
              description: "Status changes on active deals",
            },
          ].map(({ key, label, description }, idx) => (
            <div key={key}>
              {idx > 0 && <Separator className="mb-4" />}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
                <Switch
                  checked={profile?.[key] ?? false}
                  onCheckedChange={(checked) => notifMutation.mutate({ [key]: checked })}
                  disabled={notifMutation.isPending}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4" /> Security
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Two-factor authentication</p>
              <p className="text-xs text-muted-foreground">
                {profile?.twoFactorEnabled
                  ? "Enabled — your account is protected"
                  : "Not enabled — recommended for partner accounts"}
              </p>
            </div>
            <Badge variant={profile?.twoFactorEnabled ? "default" : "secondary"}>
              {profile?.twoFactorEnabled ? "On" : "Off"}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Key className="h-3 w-3 shrink-0" />
            Manage 2FA and API keys in your account security settings.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
