import { useState } from "react";
import { useFeatureAccess, getTierLabel, type PremiumFeature } from "@/hooks/use-entitlements";
import { useAuth, isPlatformStaff } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Crown, ArrowRight, Eye, X } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

interface PremiumGateProps {
  feature: PremiumFeature;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  allowPreview?: boolean;
}

function DefaultUpgradePrompt({ 
  featureLabel, 
  requiredTier, 
  userTier,
  allowPreview,
  onPreview
}: { 
  featureLabel: string; 
  requiredTier: string; 
  userTier: string;
  allowPreview?: boolean;
  onPreview?: () => void;
}) {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6" data-testid="premium-gate-upgrade-prompt">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="flex items-center justify-center gap-2">
            <Crown className="h-5 w-5 text-amber-500" />
            Premium Feature
          </CardTitle>
          <CardDescription>
            {featureLabel} requires an upgrade
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-muted rounded-md">
            <div>
              <p className="text-sm font-medium">Your current plan</p>
              <Badge variant="secondary">{getTierLabel(userTier as any)}</Badge>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Required plan</p>
              <Badge variant="default">{getTierLabel(requiredTier as any)}</Badge>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground text-center">
            Upgrade to {getTierLabel(requiredTier as any)} or higher to unlock {featureLabel} and other advanced features.
          </p>
          
          <div className="flex flex-col gap-2">
            <Button asChild className="w-full" data-testid="button-upgrade-plan">
              <Link href="/settings?tab=billing">
                View Upgrade Options
              </Link>
            </Button>
            {allowPreview && onPreview && (
              <Button 
                variant="outline" 
                className="w-full gap-2" 
                onClick={onPreview}
                data-testid="button-preview-feature"
              >
                <Eye className="h-4 w-4" />
                Preview Feature
              </Button>
            )}
            <Button asChild variant="ghost" className="w-full" data-testid="button-back-dashboard">
              <Link href="/dashboard">
                Back to Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PreviewBanner({ 
  featureLabel, 
  requiredTier,
  onClose 
}: { 
  featureLabel: string; 
  requiredTier: string;
  onClose: () => void;
}) {
  return (
    <div 
      className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-amber-950 px-4 py-2"
      data-testid="banner-preview-mode"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4" />
          <span className="text-sm font-medium">
            Preview Mode: {featureLabel}
          </span>
          <Badge variant="secondary" className="bg-amber-600/20 text-amber-950 border-amber-600">
            {getTierLabel(requiredTier as any)}+ Required
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="secondary" className="bg-white text-amber-950 gap-1" data-testid="button-upgrade-from-preview">
            <Link href="/pricing">
              <Crown className="h-3 w-3" />
              Upgrade Now
            </Link>
          </Button>
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-6 w-6 text-amber-950"
            onClick={onClose}
            data-testid="button-close-preview"
           aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PremiumGate({ feature, children, fallback, allowPreview = true }: PremiumGateProps) {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const { user, isLoading: authLoading } = useAuth();
  const { hasAccess, isLoading: entitlementLoading, featureLabel, requiredTier, userTier } = useFeatureAccess(feature);
  
  const isLoading = authLoading || entitlementLoading;
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-6">
        <div className="space-y-4 w-full max-w-md">
          <Skeleton className="h-8 w-3/4 mx-auto" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }
  
  // Platform staff (halogate_admin, halogate_support) always have access to all features
  if (isPlatformStaff(user)) {
    return <>{children}</>;
  }
  
  // Show feature in preview mode with banner
  if (isPreviewMode && !hasAccess) {
    return (
      <>
        <PreviewBanner 
          featureLabel={featureLabel}
          requiredTier={requiredTier}
          onClose={() => setIsPreviewMode(false)}
        />
        <div className="pt-10">
          {children}
        </div>
      </>
    );
  }
  
  if (!hasAccess) {
    return fallback || (
      <DefaultUpgradePrompt 
        featureLabel={featureLabel} 
        requiredTier={requiredTier} 
        userTier={userTier}
        allowPreview={allowPreview}
        onPreview={() => setIsPreviewMode(true)}
      />
    );
  }
  
  return <>{children}</>;
}

interface PremiumRouteProps {
  feature: PremiumFeature;
  component: React.ComponentType;
}

export function PremiumRoute({ feature, component: Component }: PremiumRouteProps) {
  return (
    <PremiumGate feature={feature}>
      <Component />
    </PremiumGate>
  );
}
