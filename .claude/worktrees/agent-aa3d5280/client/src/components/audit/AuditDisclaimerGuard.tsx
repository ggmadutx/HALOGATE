/**
 * Audit Disclaimer Guard Component
 *
 * Wraps audit-related pages/features and ensures users have accepted
 * the audit disclaimer before accessing them.
 *
 * Usage:
 * <AuditDisclaimerGuard context="feature_access">
 *   <AuditCenter />
 * </AuditDisclaimerGuard>
 */

import { ReactNode } from "react";
import { useAuditDisclaimer } from "@/hooks/use-audit-disclaimer";
import { AuditDisclaimerModal } from "./AuditDisclaimerModal";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Loader2 } from "lucide-react";

interface AuditDisclaimerGuardProps {
  children: ReactNode;
  context: "onboarding" | "feature_access" | "annual_reacceptance";
  /**
   * If true, checks for disclaimer but doesn't block access
   * Useful for soft enforcement during transition period
   */
  softEnforce?: boolean;
}

export function AuditDisclaimerGuard({
  children,
  context,
  softEnforce = false
}: AuditDisclaimerGuardProps) {
  const {
    status,
    isLoading,
    showModal,
    setShowModal,
    recordAcceptance,
    handleDecline
  } = useAuditDisclaimer();

  // Show loading state while checking acceptance
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="text-sm text-muted-foreground">
            Verifying compliance requirements...
          </p>
        </div>
      </div>
    );
  }

  // Soft enforcement: show modal but allow access
  if (softEnforce) {
    return (
      <>
        {children}
        {showModal && (
          <AuditDisclaimerModal
            open={showModal}
            onAccept={() => recordAcceptance(context)}
            onDecline={handleDecline}
            context={context}
          />
        )}
      </>
    );
  }

  // Hard enforcement: block access until accepted
  if (status.requiresAcceptance && !status.hasAccepted) {
    return (
      <>
        <Card className="max-w-2xl mx-auto mt-8">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="p-4 rounded-full bg-primary/10 w-fit mx-auto">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold">
                Disclaimer Required
              </h2>
              <p className="text-muted-foreground">
                Before accessing audit features, you must review and accept our Audit Disclaimer.
                This explains the scope and limitations of our compliance tools.
              </p>
            </div>
          </CardContent>
        </Card>

        <AuditDisclaimerModal
          open={showModal}
          onAccept={() => recordAcceptance(context)}
          onDecline={handleDecline}
          context={context}
        />
      </>
    );
  }

  // User has accepted, show content
  return <>{children}</>;
}

/**
 * Higher-order component version for easier wrapping
 */
export function withAuditDisclaimerGuard<P extends object>(
  Component: React.ComponentType<P>,
  context: "onboarding" | "feature_access" | "annual_reacceptance" = "feature_access",
  softEnforce = false
) {
  return function AuditDisclaimerGuardedComponent(props: P) {
    return (
      <AuditDisclaimerGuard context={context} softEnforce={softEnforce}>
        <Component {...props} />
      </AuditDisclaimerGuard>
    );
  };
}
