import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SignatureCapture } from "@/components/ui/SignatureCapture";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  FileSignature, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck,
  FileText,
  Calendar
} from "lucide-react";
import { format, isPast, formatDistanceToNow } from "date-fns";

interface Attestation {
  id: string;
  documentTitle: string;
  documentType: string;
  dueDate: string | null;
  status: string;
  priority: string;
  attestationStatement: string;
  createdAt: string;
}

interface Signature {
  id: string;
  signatureType: string;
  signedAt: string;
  verificationHash: string;
  isActive: boolean;
}

interface SignedAttestation {
  id: string;
  documentTitle: string;
  documentType: string;
  signedAt: string;
  signatureId: string;
  status: string;
}

export default function DigitalSignatureHub() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedAttestation, setSelectedAttestation] = useState<Attestation | null>(null);
  const [isSigningDialogOpen, setIsSigningDialogOpen] = useState(false);

  const { data: pendingAttestations, isLoading: isPendingLoading } = useQuery<Attestation[]>({
    queryKey: ["/api/attestations/pending"],
  });

  const { data: signatures, isLoading: isSignaturesLoading } = useQuery<Signature[]>({
    queryKey: ["/api/signatures"],
  });

  const { data: completedAttestations, isLoading: isCompletedLoading } = useQuery<SignedAttestation[]>({
    queryKey: ["/api/attestations", { status: "signed" }],
  });

  const signMutation = useMutation({
    mutationFn: async ({ attestationId, signatureData }: { 
      attestationId: string; 
      signatureData: { type: string; data: string } 
    }) => {
      const response = await apiRequest("POST", `/api/attestations/${attestationId}/sign`, {
        signatureType: signatureData.type,
        signatureData: signatureData.data,
        typedName: signatureData.type === "typed" ? signatureData.data : undefined,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Document Signed",
        description: "Your digital signature has been applied successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/attestations/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/attestations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/signatures"] });
      setIsSigningDialogOpen(false);
      setSelectedAttestation(null);
    },
    onError: () => {
      toast({
        title: "Signing Failed",
        description: "There was an error signing the document. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSignNow = (attestation: Attestation) => {
    setSelectedAttestation(attestation);
    setIsSigningDialogOpen(true);
  };

  const handleSignatureComplete = (data: { type: "typed" | "drawn" | "uploaded"; data: string }) => {
    if (!selectedAttestation) return;
    
    signMutation.mutate({
      attestationId: selectedAttestation.id,
      signatureData: data,
    });
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "urgent":
        return <Badge variant="destructive" data-testid={`badge-priority-urgent`}>Urgent</Badge>;
      case "high":
        return <Badge variant="warning" data-testid={`badge-priority-high`}>High</Badge>;
      default:
        return <Badge variant="secondary" data-testid={`badge-priority-normal`}>Normal</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "signed":
        return <Badge variant="success" data-testid={`badge-status-signed`}><CheckCircle2 className="h-3 w-3 mr-1" />Signed</Badge>;
      case "verified":
        return <Badge variant="success" data-testid={`badge-status-verified`}><ShieldCheck className="h-3 w-3 mr-1" />Verified</Badge>;
      default:
        return <Badge variant="outline" data-testid={`badge-status-${status}`}>{status}</Badge>;
    }
  };

  const truncateHash = (hash: string) => {
    if (!hash || hash.length < 16) return hash;
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return isPast(new Date(dueDate));
  };

  return (
    <div className="space-y-6 p-6 bg-background min-h-screen" data-testid="digital-signature-hub">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <FileSignature className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">
            Digital Signature Hub
          </h1>
        </div>
        <p className="text-muted-foreground" data-testid="page-description">
          Manage document attestations and digital signatures with secure verification.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="card-pending-attestations">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-amber-500" />
                  Pending Attestations
                </CardTitle>
                <CardDescription>
                  Documents awaiting your signature
                </CardDescription>
              </div>
              {pendingAttestations && pendingAttestations.length > 0 && (
                <Badge variant="secondary" data-testid="badge-pending-count">
                  {pendingAttestations.length} pending
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isPendingLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between gap-4 p-4 border rounded-lg">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                    <Skeleton className="h-9 w-24" />
                  </div>
                ))}
              </div>
            ) : pendingAttestations && pendingAttestations.length > 0 ? (
              <div className="space-y-3">
                {pendingAttestations.map((attestation) => (
                  <div 
                    key={attestation.id} 
                    className="flex items-center justify-between gap-4 p-4 border rounded-lg hover-elevate transition-colors"
                    data-testid={`attestation-item-${attestation.id}`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="font-medium text-foreground truncate" data-testid={`text-document-title-${attestation.id}`}>
                          {attestation.documentTitle}
                        </span>
                        {getPriorityBadge(attestation.priority)}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                        <span data-testid={`text-document-type-${attestation.id}`}>{attestation.documentType}</span>
                        {attestation.dueDate && (
                          <span className={`flex items-center gap-1 ${isOverdue(attestation.dueDate) ? "text-destructive" : ""}`}>
                            <Calendar className="h-3 w-3" />
                            {isOverdue(attestation.dueDate) ? (
                              <>
                                <AlertTriangle className="h-3 w-3" />
                                Overdue by {formatDistanceToNow(new Date(attestation.dueDate))}
                              </>
                            ) : (
                              <>Due {format(new Date(attestation.dueDate), "MMM d, yyyy")}</>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button 
                      onClick={() => handleSignNow(attestation)}
                      data-testid={`button-sign-now-${attestation.id}`}
                    >
                      Sign Now
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground" data-testid="empty-pending">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-500/50" />
                <p>No pending attestations</p>
                <p className="text-sm">All documents have been signed</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-completed-signatures">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-green-500" />
                  Completed Signatures
                </CardTitle>
                <CardDescription>
                  Documents you have signed
                </CardDescription>
              </div>
              {completedAttestations && completedAttestations.length > 0 && (
                <Badge variant="success" data-testid="badge-completed-count">
                  {completedAttestations.length} signed
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isCompletedLoading || isSignaturesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-4 border rounded-lg space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
            ) : completedAttestations && completedAttestations.length > 0 ? (
              <div className="space-y-3">
                {completedAttestations.map((attestation) => {
                  const signature = signatures?.find(s => s.id === attestation.signatureId);
                  return (
                    <div 
                      key={attestation.id} 
                      className="p-4 border rounded-lg space-y-2"
                      data-testid={`completed-item-${attestation.id}`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-medium text-foreground" data-testid={`text-signed-title-${attestation.id}`}>
                          {attestation.documentTitle}
                        </span>
                        {getStatusBadge(attestation.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Signed {attestation.signedAt ? format(new Date(attestation.signedAt), "MMM d, yyyy 'at' h:mm a") : "—"}
                        </span>
                      </div>
                      {signature?.verificationHash && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono bg-muted/50 px-2 py-1 rounded">
                          <ShieldCheck className="h-3 w-3 text-green-500" />
                          <span data-testid={`text-hash-${attestation.id}`}>
                            Hash: {truncateHash(signature.verificationHash)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground" data-testid="empty-completed">
                <FileSignature className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No signed documents yet</p>
                <p className="text-sm">Sign pending attestations to see them here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isSigningDialogOpen} onOpenChange={setIsSigningDialogOpen}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-signing">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5 text-primary" />
              Sign Document
            </DialogTitle>
            <DialogDescription>
              {selectedAttestation?.documentTitle}
            </DialogDescription>
          </DialogHeader>
          
          {selectedAttestation && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg text-sm">
                <p className="font-medium mb-2">Attestation Statement:</p>
                <p className="text-muted-foreground" data-testid="text-attestation-statement">
                  {selectedAttestation.attestationStatement}
                </p>
              </div>
              
              <SignatureCapture 
                onSignatureComplete={handleSignatureComplete}
              />
              
              {signMutation.isPending && (
                <div className="flex items-center justify-center py-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
                  <span className="ml-2 text-sm text-muted-foreground">Applying signature...</span>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
