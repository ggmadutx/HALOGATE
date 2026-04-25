/**
 * Audit Disclaimer Modal - Mandatory Click-Through
 * Must be shown to all users before accessing audit features
 * Implements End User Disclaimer requirements from legalDocuments.ts
 */

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, FileText, Scale, User } from "lucide-react";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AuditDisclaimerModalProps {
  open: boolean;
  onAccept: () => void;
  onDecline: () => void;
  context?: "onboarding" | "audit_feature_access" | "annual_reacceptance";
}

export function AuditDisclaimerModal({
  open,
  onAccept,
  onDecline,
  context = "audit_feature_access",
}: AuditDisclaimerModalProps) {
  const [readSection1, setReadSection1] = useState(false);
  const [readSection2, setReadSection2] = useState(false);
  const [readSection3, setReadSection3] = useState(false);
  const [readSection4, setReadSection4] = useState(false);
  const [acknowledges1, setAcknowledges1] = useState(false);
  const [acknowledges2, setAcknowledges2] = useState(false);
  const [acknowledges3, setAcknowledges3] = useState(false);
  const [acknowledges4, setAcknowledges4] = useState(false);

  const allSectionsRead = readSection1 && readSection2 && readSection3 && readSection4;
  const allAcknowledged = acknowledges1 && acknowledges2 && acknowledges3 && acknowledges4;
  const canAccept = allSectionsRead && allAcknowledged;

  const getContextMessage = () => {
    switch (context) {
      case "onboarding":
        return "Please review and accept this disclaimer before accessing the platform.";
      case "annual_reacceptance":
        return "Annual re-acknowledgment required for Enterprise/Institutional tier users.";
      default:
        return "Please review and accept this disclaimer before accessing audit preparation features.";
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl max-h-[90vh]" hideCloseButton>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Scale className="h-6 w-6 text-blue-600" />
            Audit Preparation & Compliance Disclaimer
          </DialogTitle>
          <DialogDescription>{getContextMessage()}</DialogDescription>
        </DialogHeader>

        {/* Critical Disclaimers Alert */}
        <Alert className="border-red-300 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-900 font-bold">NO AUDIT GUARANTEE</AlertTitle>
          <AlertDescription className="text-red-800 space-y-1">
            <p className="font-semibold">
              THE PLATFORM DOES NOT GUARANTEE THAT YOU WILL PASS ANY AUDIT, CERTIFICATION, OR
              REGULATORY EXAMINATION.
            </p>
            <p className="text-sm">
              This platform provides tools to facilitate compliance management. It is NOT legal
              advice, NOT a substitute for professional services, and does NOT guarantee regulatory
              compliance.
            </p>
          </AlertDescription>
        </Alert>

        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-6 py-4">
            {/* Section 1: GRC Program Framework */}
            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  1. GRC Program Framework
                </h3>
                <Checkbox
                  id="read-section-1"
                  checked={readSection1}
                  onCheckedChange={(checked) => setReadSection1(checked === true)}
                />
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>
                  <strong>Nature of Platform:</strong> Griot is a software tool designed to assist
                  organizations in building, managing, and documenting Governance, Risk, and
                  Compliance (GRC) programs.
                </p>
                <p>
                  <strong>What the Platform Provides:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Policy templates and documentation frameworks</li>
                  <li>Risk assessment methodologies and tracking</li>
                  <li>Control mapping and evidence collection workflows</li>
                  <li>Regulatory deadline and task management</li>
                  <li>Audit preparation and reporting tools</li>
                </ul>
                <p className="font-semibold text-red-700">
                  THE PLATFORM AND ALL ASSOCIATED SERVICES DO NOT CONSTITUTE LEGAL ADVICE.
                </p>
                <p>
                  Templates, frameworks, and recommendations are for informational and
                  organizational purposes only. Platform outputs require review by qualified
                  professionals. Regulatory requirements vary by jurisdiction and business context.
                  Compliance obligations are ultimately YOUR responsibility.
                </p>
              </div>
            </div>

            {/* Section 2: Implementation Responsibility */}
            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <User className="h-5 w-5 text-orange-600" />
                  2. Your Implementation Responsibility
                </h3>
                <Checkbox
                  id="read-section-2"
                  checked={readSection2}
                  onCheckedChange={(checked) => setReadSection2(checked === true)}
                />
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>
                  <strong>Your Management is Solely Responsible For:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Determining which regulatory frameworks apply to your operations</li>
                  <li>Selecting and customizing policies appropriate for your risk profile</li>
                  <li>Actually implementing controls (not just documenting them)</li>
                  <li>Training personnel on compliance obligations</li>
                  <li>Enforcing policies and addressing non-compliance</li>
                  <li>Making resource allocation decisions for compliance activities</li>
                </ul>
                <p className="font-semibold">
                  The platform facilitates documentation and tracking, but YOU must:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Actually implement the controls documented in the platform</li>
                  <li>Maintain evidence of control operation beyond platform records</li>
                  <li>Address gaps identified through platform assessments</li>
                  <li>Ensure accuracy of data entered into the platform</li>
                </ul>
                <p>
                  Compliance is an ongoing process requiring regular review and adaptation as
                  regulations, business operations, and risk environments evolve.
                </p>
              </div>
            </div>

            {/* Section 3: Professional Services Disclaimer */}
            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <Scale className="h-5 w-5 text-purple-600" />
                  3. Professional Services Disclaimer
                </h3>
                <Checkbox
                  id="read-section-3"
                  checked={readSection3}
                  onCheckedChange={(checked) => setReadSection3(checked === true)}
                />
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>
                  <strong>Griot and Authorized Resellers Are NOT:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Certified Public Accountants (CPA) or accounting firms</li>
                  <li>Law firms or licensed attorneys</li>
                  <li>Licensed auditors or assessors</li>
                  <li>Registered investment advisors</li>
                  <li>Regulatory agencies or authorities</li>
                </ul>
                <p className="font-semibold">
                  Use of the platform does NOT create an attorney-client, accountant-client, or
                  other professional services relationship.
                </p>
                <p>
                  <strong>You Should Engage Qualified Professionals For:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Legal interpretation of regulatory requirements</li>
                  <li>Audit and attestation services</li>
                  <li>Tax and accounting advice</li>
                  <li>Regulatory filings and submissions</li>
                  <li>Incident response requiring legal privilege</li>
                </ul>
              </div>
            </div>

            {/* Section 4: Audit Prep Feature Limitations */}
            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  4. Audit Prep Feature Limitations
                </h3>
                <Checkbox
                  id="read-section-4"
                  checked={readSection4}
                  onCheckedChange={(checked) => setReadSection4(checked === true)}
                />
              </div>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>
                  <strong>Audit Preparation Features are Data Organization Tools That:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Organize documentation for efficient auditor review</li>
                  <li>Track control evidence and attestations</li>
                  <li>Generate formatted reports and evidence packages</li>
                  <li>Provide cryptographic integrity verification of exports</li>
                  <li>Maintain chain of custody documentation</li>
                </ul>
                <p className="font-bold text-red-700 text-base">
                  THE PLATFORM DOES NOT GUARANTEE THAT YOU WILL PASS ANY AUDIT, CERTIFICATION, OR
                  REGULATORY EXAMINATION.
                </p>
                <p>
                  <strong>The Final Determination of Audit Readiness Rests With:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>YOUR MANAGEMENT: Ultimately responsible for compliance readiness</li>
                  <li>
                    YOUR INDEPENDENT AUDITOR/ASSESSOR: Makes final determination of control
                    effectiveness
                  </li>
                </ul>
                <p>
                  Auditors may require additional evidence, apply different interpretations, or
                  identify issues not detected by platform assessments. Budget time and resources
                  for auditor requests beyond platform outputs.
                </p>
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Acknowledgments */}
        <div className="space-y-3 py-4 border-t">
          <h3 className="font-semibold">Required Acknowledgments</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Checkbox
                id="ack-1"
                checked={acknowledges1}
                onCheckedChange={(checked) => setAcknowledges1(checked === true)}
                disabled={!allSectionsRead}
              />
              <Label htmlFor="ack-1" className="text-sm cursor-pointer">
                I have read and understood all sections above
              </Label>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox
                id="ack-2"
                checked={acknowledges2}
                onCheckedChange={(checked) => setAcknowledges2(checked === true)}
                disabled={!allSectionsRead}
              />
              <Label htmlFor="ack-2" className="text-sm cursor-pointer">
                I understand this platform does NOT guarantee audit success or regulatory compliance
              </Label>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox
                id="ack-3"
                checked={acknowledges3}
                onCheckedChange={(checked) => setAcknowledges3(checked === true)}
                disabled={!allSectionsRead}
              />
              <Label htmlFor="ack-3" className="text-sm cursor-pointer">
                I understand my organization is solely responsible for compliance programs and
                regulatory obligations
              </Label>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox
                id="ack-4"
                checked={acknowledges4}
                onCheckedChange={(checked) => setAcknowledges4(checked === true)}
                disabled={!allSectionsRead}
              />
              <Label htmlFor="ack-4" className="text-sm cursor-pointer">
                I will not rely solely on platform outputs for compliance determinations and will
                engage qualified professionals
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter className="border-t pt-4">
          <Button variant="outline" onClick={onDecline}>
            Decline (Exit)
          </Button>
          <Button
            onClick={onAccept}
            disabled={!canAccept}
            className="bg-blue-600 hover:bg-blue-700"
          >
            I Accept and Acknowledge
          </Button>
        </DialogFooter>

        {!allSectionsRead && (
          <p className="text-xs text-muted-foreground text-center -mt-2">
            Please read all sections (check the boxes on the right) before acknowledging
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
