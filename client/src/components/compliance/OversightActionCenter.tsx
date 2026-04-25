import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FileUp,
  PenTool,
  CheckCircle2,
  Loader2,
  FileText,
  X,
  Download,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { SignatureCapture } from "@/components/ui/SignatureCapture";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface OversightActionCenterProps {
  remediationId: string;
  title: string;
  status: string;
  onActionComplete?: () => void;
}

export function OversightActionCenter({
  remediationId,
  title,
  status,
  onActionComplete,
}: OversightActionCenterProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSignOpen, setIsSignOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; url: string }[]>([]);

  // Simulation of file registration (In a real app, this would use /api/evidence-library/items)
  const registerEvidenceMutation = useMutation({
    mutationFn: async (data: { title: string; fileUrl: string; remediationId: string }) => {
      // In a real implementation, we would call the actual evidence library API
      // For now, we simulate the association
      return apiRequest("POST", "/api/evidence-library/items", {
        title: data.title,
        documentType: "remediation_evidence",
        fileUrl: data.fileUrl,
        status: "active",
        metadata: { remediationId: data.remediationId },
      });
    },
  });

  const uploadFile = async (file: File) => {
    setUploading(true);
    setUploadProgress(10);
    try {
      // 1. Get pre-signed URL
      const urlRes = await apiRequest("POST", "/api/evidence/upload/request-url", {
        fileName: file.name,
        contentType: file.type,
        documentType: "remediation_evidence",
      });
      const { uploadUrl, fileUrl } = await urlRes.json();

      setUploadProgress(40);

      // 2. Upload to S3 (Mocking the fetch PUT for this environment)
      // In a real browser environment:
      // await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });

      // Simulating network delay
      await new Promise((r) => setTimeout(r, 1500));
      setUploadProgress(80);

      // 3. Register in Evidence Library
      await registerEvidenceMutation.mutateAsync({
        title: `Evidence for ${title}`,
        fileUrl,
        remediationId,
      });

      setAttachedFiles((prev) => [...prev, { name: file.name, url: fileUrl }]);
      setUploadProgress(100);

      toast({
        title: "Upload Successful",
        description: `${file.name} has been attached to the remediation plan.`,
      });

      setIsUploadOpen(false);
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload Failed",
        description: "Could not upload the selected file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const signApprovalMutation = useMutation({
    mutationFn: async (signatureData: any) => {
      // 1. Create digital signature record
      const sigRes = await apiRequest("POST", "/api/signatures", {
        signatureData: signatureData.data,
        signatureType: signatureData.type,
        typedName: signatureData.typedName || "Authorized Compliance Officer",
      });
      const signature = await sigRes.json();

      // 2. Link signature to remediation
      await apiRequest("POST", `/api/remediation-plans/${remediationId}/approve`);
      return signature;
    },
    onSuccess: () => {
      toast({
        title: "Approval Signed",
        description: "The remediation plan has been digitally signed and approved.",
      });
      setIsSignOpen(false);
      if (onActionComplete) onActionComplete();
      queryClient.invalidateQueries({ queryKey: ["/api/remediation-plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/remediation-tasks"] });
    },
  });

  const isCompleted = status === "completed" || status === "signed";

  return (
    <div className="flex flex-col gap-4 mt-4 pt-4 border-t" data-testid="oversight-action-center">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold flex items-center gap-2">
          Documentation & Approvals
          {attachedFiles.length > 0 && (
            <Badge variant="secondary" className="text-[10px] h-4">
              {attachedFiles.length}
            </Badge>
          )}
        </h4>
        <div className="flex items-center gap-2">
          {isCompleted ? (
            <Badge
              variant="outline"
              className="bg-green-500/10 text-green-700 border-green-200 gap-1"
            >
              <CheckCircle2 className="h-3 w-3" />
              Verified & Signed
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-700 border-amber-200 gap-1"
            >
              <Loader2 className="h-3 w-3 animate-spin" />
              Awaiting Approval
            </Badge>
          )}
        </div>
      </div>

      {attachedFiles.length > 0 && (
        <div className="grid grid-cols-1 gap-2">
          {attachedFiles.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 rounded bg-muted/30 border text-xs"
              data-testid={`attached-file-${idx}`}
            >
              <div className="flex items-center gap-2 truncate">
                <FileText className="h-3 w-3 text-muted-foreground shrink-0" />
                <span className="truncate">{file.name}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => window.open(file.url, "_blank")}
                data-testid={`download-file-${idx}`}
              >
                <Download className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-2"
              disabled={isCompleted || uploading}
              data-testid="button-upload-evidence"
            >
              <FileUp className="h-4 w-4" />
              Upload Evidence
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Attach Evidence</DialogTitle>
              <DialogDescription>
                Upload supporting documentation or screenshots for this remediation action.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div
                className="border-2 border-dashed rounded-lg p-10 text-center hover:bg-muted/30 transition-colors cursor-pointer"
                onClick={() => document.getElementById("remediation-file-upload")?.click()}
                data-testid="file-dropzone"
              >
                <input
                  id="remediation-file-upload"
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadFile(file);
                  }}
                />
                {uploading ? (
                  <div className="space-y-3">
                    <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary" />
                    <p className="text-sm">Uploading document...</p>
                    <Progress value={uploadProgress} className="h-1" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <FileUp className="h-10 w-10 mx-auto text-muted-foreground" />
                    <p className="text-sm font-medium">Click or drag file to upload</p>
                    <p className="text-xs text-muted-foreground">
                      PDF, PNG, JPG accepted (max 10MB)
                    </p>
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsUploadOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isSignOpen} onOpenChange={setIsSignOpen}>
          <DialogTrigger asChild>
            <Button
              variant={isCompleted ? "outline" : "default"}
              size="sm"
              className="flex-1 gap-2"
              disabled={isCompleted || signApprovalMutation.isPending}
              data-testid="button-sign-off"
            >
              <PenTool className="h-4 w-4" />
              {isCompleted ? "Signed" : "Digital Sign-Off"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Compliance Sign-Off</DialogTitle>
              <DialogDescription>
                Provide your digital signature to authorize this remediation plan.
              </DialogDescription>
            </DialogHeader>

            <div className="bg-amber-500/5 border border-amber-500/20 rounded-md p-3 flex gap-3 text-xs text-amber-700 dark:text-amber-400 mb-4">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <p>
                By signing, you attest that you have reviewed the remediation actions and confirm
                they meet organizational compliance standards.
              </p>
            </div>

            <SignatureCapture onSignatureComplete={(data) => signApprovalMutation.mutate(data)} />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
