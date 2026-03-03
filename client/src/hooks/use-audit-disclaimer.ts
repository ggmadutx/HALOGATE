/**
 * Hook for managing audit disclaimer acceptance
 *
 * Checks if user needs to accept/reaccept audit disclaimer
 * and provides methods to record acceptance
 */

import { useState, useEffect } from "react";
import { useAuth } from "./use-auth";
import { apiRequest } from "@/lib/queryClient";

export interface AuditDisclaimerStatus {
  requiresAcceptance: boolean;
  hasAccepted: boolean;
  lastAcceptanceDate: string | null;
  context: "onboarding" | "feature_access" | "annual_reacceptance" | null;
}

export function useAuditDisclaimer() {
  const { user } = useAuth();
  const [status, setStatus] = useState<AuditDisclaimerStatus>({
    requiresAcceptance: false,
    hasAccepted: false,
    lastAcceptanceDate: null,
    context: null
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Check if user needs to accept disclaimer
  useEffect(() => {
    async function checkAcceptance() {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      // Demo users bypass audit disclaimer
      if (user?.isDemo) {
        setStatus({
          requiresAcceptance: false,
          hasAccepted: true,
          lastAcceptanceDate: new Date().toISOString(),
          context: "feature_access"
        });
        setIsLoading(false);
        return;
      }

      try {
        // Check acceptance status via API
        const response = await apiRequest<{
          requiresAcceptance: boolean;
          hasAccepted: boolean;
          lastAcceptanceDate: string | null;
          latestVersion: string;
          context: string;
        }>(
          "GET",
          `/api/document-acceptances/check/${user.id}/audit-disclaimer`
        );

        setStatus({
          requiresAcceptance: response.requiresAcceptance,
          hasAccepted: response.hasAccepted,
          lastAcceptanceDate: response.lastAcceptanceDate,
          context: response.context as any
        });

        // Show modal if acceptance is required
        if (response.requiresAcceptance) {
          setShowModal(true);
        }
      } catch (error) {
        console.error("Error checking audit disclaimer acceptance:", error);
        // On error, assume acceptance is required to be safe
        setStatus({
          requiresAcceptance: true,
          hasAccepted: false,
          lastAcceptanceDate: null,
          context: "feature_access"
        });
      } finally {
        setIsLoading(false);
      }
    }

    checkAcceptance();
  }, [user?.id]);

  /**
   * Record user acceptance of audit disclaimer
   */
  const recordAcceptance = async (context: "onboarding" | "feature_access" | "annual_reacceptance") => {
    if (!user?.id) {
      throw new Error("User not authenticated");
    }

    try {
      await apiRequest("POST", "/api/document-acceptances", {
        userId: user.id,
        organizationId: user.orgProfileId,
        documentId: "audit-disclaimer",
        documentName: "Audit Disclaimer",
        version: "1.0",
        acceptanceMethod: "click_through",
        acceptanceContext: context,
        verified: true
      });

      // Update local state
      setStatus({
        requiresAcceptance: false,
        hasAccepted: true,
        lastAcceptanceDate: new Date().toISOString(),
        context
      });

      setShowModal(false);
    } catch (error) {
      console.error("Error recording audit disclaimer acceptance:", error);
      throw error;
    }
  };

  /**
   * Handle user declining disclaimer
   */
  const handleDecline = () => {
    setShowModal(false);
    // Redirect user away from audit features or show appropriate message
  };

  /**
   * Force show modal (for manual trigger)
   */
  const forceShow = () => {
    setShowModal(true);
  };

  return {
    status,
    isLoading,
    showModal,
    setShowModal,
    recordAcceptance,
    handleDecline,
    forceShow
  };
}
