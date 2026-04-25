import { Link } from "wouter";
import { Shield } from "lucide-react";

interface DataCollectionDisclaimerProps {
  variant?: "standard" | "dsar" | "minimal";
  className?: string;
  processingBasis?: string;
}

export function DataCollectionDisclaimer({
  variant = "standard",
  className = "",
  processingBasis = "GDPR Article 6(1)(b) (contractual necessity) and Article 6(1)(f) (legitimate interest)",
}: DataCollectionDisclaimerProps) {
  if (variant === "minimal") {
    return (
      <p
        className={`text-xs text-muted-foreground ${className}`}
        data-testid="text-privacy-disclaimer"
      >
        By submitting, you agree to our{" "}
        <Link
          href="/privacy-policy"
          className="underline"
          data-testid="link-privacy-policy-disclaimer"
        >
          Privacy Policy
        </Link>
        . We never sell your data.
      </p>
    );
  }

  if (variant === "dsar") {
    return (
      <div
        className={`flex items-start gap-2 rounded-md border border-border bg-muted/30 p-3 ${className}`}
        data-testid="text-privacy-disclaimer-dsar"
      >
        <Shield className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Information provided in this request is processed solely for the purpose of fulfilling
          your data subject rights under GDPR Article 15-22, CCPA, and applicable privacy
          regulations. Your identity will be verified before any data is disclosed. See our{" "}
          <Link
            href="/privacy-policy"
            className="underline"
            data-testid="link-privacy-policy-disclaimer"
          >
            Privacy Policy
          </Link>{" "}
          for details on how we handle privacy requests.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`flex items-start gap-2 rounded-md border border-border bg-muted/30 p-3 ${className}`}
      data-testid="text-privacy-disclaimer"
    >
      <Shield className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
      <p className="text-xs text-muted-foreground leading-relaxed">
        By submitting this form, you consent to the processing of your personal data in accordance
        with {processingBasis}. Your information is encrypted in transit and at rest. We do not sell
        or share your data with third parties for marketing purposes. See our{" "}
        <Link
          href="/privacy-policy"
          className="underline"
          data-testid="link-privacy-policy-disclaimer"
        >
          Privacy Policy
        </Link>{" "}
        for full details.
      </p>
    </div>
  );
}
