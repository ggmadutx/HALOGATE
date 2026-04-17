import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";

/**
 * Applies/removes the auditor-mode CSS class on the document body.
 * Auditor mode enforces read-only UI behaviour and the verification banner.
 */
export function useAuditorMode(): void {
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role === "auditor") {
      document.body.classList.add("auditor-mode");
    } else {
      document.body.classList.remove("auditor-mode");
    }
    return () => {
      document.body.classList.remove("auditor-mode");
    };
  }, [user?.role]);
}
