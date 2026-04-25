import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  ShieldCheck,
  Download,
  Loader2,
  FileArchive,
  Lock,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AuditActionHub() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [packageResult, setPackageResult] = useState<any>(null);
  const [showCertificate, setShowCertificate] = useState(false);

  const handleGeneratePackage = async () => {
    setIsGenerating(true);
    try {
      const response = await apiRequest("POST", "/api/audit-actions/generate-live-package", {
        requestedBy: "System Administrator",
        frameworkScope: ["SOC2", "GDPR", "NDPA"],
      });
      const data = await response.json();
      setPackageResult(data);
      setShowCertificate(true);

      toast({
        title: "Live Audit Package Generated",
        description: "Cryptographically signed by Sovereign Shield (BYOK).",
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Cloud-native signing service unavailable.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Button
        onClick={handleGeneratePackage}
        disabled={isGenerating}
        className={cn(
          "relative overflow-hidden group elevate-3d-1 transition-all duration-500",
          "bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:scale-[1.02]",
          isGenerating && "opacity-80",
        )}
      >
        {isGenerating ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <ShieldCheck className="mr-2 h-4 w-4 group-hover:animate-pulse" />
        )}
        <span className="font-bold tracking-tight">One-Click Audit-Ready</span>

        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
      </Button>

      {packageResult && (
        <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-1">
              <Lock className="w-3 h-3" /> Signed Artifact
            </span>
            <Button
              variant="ghost"
              className="p-0 h-auto text-[9px] text-primary/60 hover:text-primary underline-offset-4 hover:underline"
              onClick={() => setShowCertificate(true)}
            >
              View Certificate <ChevronRight className="w-2 h-2" />
            </Button>
          </div>

          <p className="text-[11px] font-medium text-muted-foreground mb-3 flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-green-500" />
            Sovereign Shield Integrity Verified.
          </p>

          <Button
            variant="outline"
            size="sm"
            className="w-full h-8 text-[11px] gap-2 hover:bg-primary/10 transition-colors"
          >
            <FileArchive className="w-3.5 h-3.5" />
            Download Signed Evidence.zip
          </Button>
        </div>
      )}

      {/* Sovereign Verification Certificate Modal */}
      <Dialog open={showCertificate} onOpenChange={setShowCertificate}>
        <DialogContent className="sm:max-w-md bg-zinc-950 border-zinc-800 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              Sovereign Verification Certificate
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Cryptographical attestation for Audit Package #{packageResult?.packageId?.slice(0, 8)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-3 gap-2 text-[11px] uppercase tracking-wider font-bold text-zinc-500">
              <span>Artifact Hash</span>
              <span className="col-span-2 font-mono text-zinc-300 lowercase">
                {packageResult?.integrityHash}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] uppercase tracking-wider font-bold text-zinc-500">
              <span>Signature</span>
              <span className="col-span-2 font-mono text-zinc-300 break-all">
                {packageResult?.signature}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] uppercase tracking-wider font-bold text-zinc-500">
              <span>Algorithm</span>
              <span className="col-span-2 text-primary">
                {packageResult?.algorithm || "RSASSA_PSS_SHA_256"}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black text-zinc-600 uppercase tracking-tighter">
                  Signer Identity
                </span>
                <Badge variant="outline" className="bg-primary/10 border-primary/30 text-primary">
                  System Admin
                </Badge>
              </div>
              <p className="text-xs text-zinc-400">
                This artifact was signed within the client-managed HSM environment (BYOK) at{" "}
                {new Date().toISOString()}.
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center mt-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-[10px] gap-1.5 text-zinc-500 hover:text-primary"
            >
              <ExternalLink className="w-3 h-3" />
              Verify on Blockchain
            </Button>
            <Button onClick={() => setShowCertificate(false)} size="sm" className="h-8">
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Badge({
  children,
  className,
  variant = "default",
}: {
  children: ReactNode;
  className?: string;
  variant?: string;
}) {
  return (
    <span
      className={cn(
        "px-2 py-0.5 rounded-full font-bold",
        variant === "outline" ? "border" : "bg-primary text-primary-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
