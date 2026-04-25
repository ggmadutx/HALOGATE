import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Pen,
  FileCheck,
  User,
  Mail,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Shield,
  Hash,
  Plus,
  X,
  Send,
} from "lucide-react";

interface Signatory {
  name: string;
  email: string;
  title?: string;
  company?: string;
  role: string;
  signingOrder?: number;
}

interface ESignModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentName: string;
  documentContent: string;
  documentTemplateId?: string;
  customizations?: Record<string, string>;
  onSuccess?: () => void;
}

export function ESignModal({
  open,
  onOpenChange,
  documentName,
  documentContent,
  documentTemplateId,
  customizations,
  onSuccess,
}: ESignModalProps) {
  const { toast } = useToast();
  const [signatories, setSignatories] = useState<Signatory[]>([
    { name: "", email: "", title: "", company: "", role: "signer", signingOrder: 1 },
  ]);
  const [expiresInDays, setExpiresInDays] = useState(30);

  const createRequestMutation = useMutation({
    mutationFn: async (data: {
      documentName: string;
      documentContent: string;
      documentTemplateId?: string;
      customizations?: Record<string, string>;
      signatories: Signatory[];
      expiresInDays: number;
    }) => {
      const response = await apiRequest("POST", "/api/esign/requests", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Signature request created",
        description: "Signing links have been generated for all signatories.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/esign/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/esign/stats"] });
      onSuccess?.();
      onOpenChange(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create request",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSignatories([
      { name: "", email: "", title: "", company: "", role: "signer", signingOrder: 1 },
    ]);
    setExpiresInDays(30);
  };

  const addSignatory = () => {
    setSignatories([
      ...signatories,
      {
        name: "",
        email: "",
        title: "",
        company: "",
        role: "signer",
        signingOrder: signatories.length + 1,
      },
    ]);
  };

  const removeSignatory = (index: number) => {
    if (signatories.length > 1) {
      const updated = signatories.filter((_, i) => i !== index);
      setSignatories(updated.map((s, i) => ({ ...s, signingOrder: i + 1 })));
    }
  };

  const updateSignatory = (index: number, field: keyof Signatory, value: string) => {
    const updated = [...signatories];
    updated[index] = { ...updated[index], [field]: value };
    setSignatories(updated);
  };

  const isValid = signatories.every(
    (s) => s.name.trim() && s.email.trim() && s.email.includes("@"),
  );

  const handleSubmit = () => {
    if (!isValid) {
      toast({
        title: "Invalid signatories",
        description: "Please provide valid name and email for all signatories.",
        variant: "destructive",
      });
      return;
    }

    createRequestMutation.mutate({
      documentName,
      documentContent,
      documentTemplateId,
      customizations,
      signatories,
      expiresInDays,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pen className="w-5 h-5 text-primary" />
            Request E-Signatures
          </DialogTitle>
          <DialogDescription>
            Send this document for electronic signature. Each signatory will receive a unique
            signing link.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6 py-4">
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm" data-testid="text-document-name">
                    {documentName}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Document will be sent for signature with hash verification
                  </p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      <Shield className="w-3 h-3 mr-1" />
                      SHA-256 Hash Verified
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      <Hash className="w-3 h-3 mr-1" />
                      Audit Trail Enabled
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Label className="text-sm font-medium">Signatories</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addSignatory}
                  data-testid="button-add-signatory"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Signatory
                </Button>
              </div>

              <div className="space-y-3">
                {signatories.map((signatory, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                          {index + 1}
                        </div>
                        <span className="text-sm font-medium">Signatory {index + 1}</span>
                      </div>
                      {signatories.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeSignatory(index)}
                          data-testid={`button-remove-signatory-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Full Name *</Label>
                        <div className="relative">
                          <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="John Smith"
                            value={signatory.name}
                            onChange={(e) => updateSignatory(index, "name", e.target.value)}
                            className="pl-9"
                            data-testid={`input-signatory-name-${index}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Email Address *</Label>
                        <div className="relative">
                          <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="email"
                            placeholder="john@company.com"
                            value={signatory.email}
                            onChange={(e) => updateSignatory(index, "email", e.target.value)}
                            className="pl-9"
                            data-testid={`input-signatory-email-${index}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Title</Label>
                        <Input
                          placeholder="CEO, Legal Counsel, etc."
                          value={signatory.title || ""}
                          onChange={(e) => updateSignatory(index, "title", e.target.value)}
                          data-testid={`input-signatory-title-${index}`}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Company</Label>
                        <div className="relative">
                          <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="Company name"
                            value={signatory.company || ""}
                            onChange={(e) => updateSignatory(index, "company", e.target.value)}
                            className="pl-9"
                            data-testid={`input-signatory-company-${index}`}
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Expiration</Label>
              <div className="flex items-center gap-3 flex-wrap">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <Input
                  type="number"
                  min={1}
                  max={90}
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(parseInt(e.target.value) || 30)}
                  className="w-24"
                  data-testid="input-expires-days"
                />
                <span className="text-sm text-muted-foreground">days from today</span>
              </div>
            </div>

            <Card className="p-4 bg-muted/50">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-emerald-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-sm">Legal Compliance</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    This e-signature process complies with ESIGN Act (US), eIDAS (EU), and common
                    law requirements. All signatures include timestamp, IP address, and
                    cryptographic verification.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-esign"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValid || createRequestMutation.isPending}
            data-testid="button-send-for-signature"
          >
            {createRequestMutation.isPending ? (
              <>Processing...</>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send for Signature
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface SigningPanelProps {
  accessToken: string;
  onComplete?: () => void;
}

export function SigningPanel({ accessToken, onComplete }: SigningPanelProps) {
  const { toast } = useToast();
  const [typedName, setTypedName] = useState("");
  const [agreed, setAgreed] = useState(false);

  const signMutation = useMutation({
    mutationFn: async (data: { typedName: string }) => {
      const response = await apiRequest("POST", `/api/esign/sign/${accessToken}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Document signed successfully",
        description: "Your signature has been recorded with full audit trail.",
      });
      onComplete?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Signing failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const declineMutation = useMutation({
    mutationFn: async (data: { reason: string }) => {
      const response = await apiRequest("POST", `/api/esign/decline/${accessToken}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Document declined",
        description: "Your response has been recorded.",
      });
      onComplete?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to decline",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSign = () => {
    if (!agreed || !typedName.trim()) {
      toast({
        title: "Please complete all fields",
        description: "You must type your name and agree to the terms.",
        variant: "destructive",
      });
      return;
    }
    signMutation.mutate({ typedName });
  };

  return (
    <Card className="p-6 space-y-6">
      <div className="text-center space-y-2">
        <FileCheck className="w-12 h-12 text-primary mx-auto" />
        <h2 className="text-xl font-semibold">Sign Document</h2>
        <p className="text-sm text-muted-foreground">Please review and sign the document below</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Type your full legal name to sign</Label>
          <Input
            placeholder="Your full name"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            className="text-center text-lg font-medium"
            style={{ fontFamily: "'Brush Script MT', cursive" }}
            data-testid="input-typed-signature"
          />
          {typedName && (
            <div className="p-4 border rounded-md bg-muted/30 text-center">
              <p className="text-2xl" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                {typedName}
              </p>
              <p className="text-xs text-muted-foreground mt-2">Signature preview</p>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2">
          <Checkbox
            id="agree"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked === true)}
            data-testid="checkbox-agree-terms"
          />
          <Label htmlFor="agree" className="text-sm text-muted-foreground leading-relaxed">
            I agree that my typed name above constitutes my legally binding electronic signature. I
            understand that this signature will be recorded with my IP address and timestamp.
          </Label>
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => declineMutation.mutate({ reason: "Declined by signatory" })}
          disabled={declineMutation.isPending}
          data-testid="button-decline-signature"
        >
          Decline
        </Button>
        <Button
          className="flex-1"
          onClick={handleSign}
          disabled={!agreed || !typedName.trim() || signMutation.isPending}
          data-testid="button-submit-signature"
        >
          {signMutation.isPending ? (
            "Signing..."
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Sign Document
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}
