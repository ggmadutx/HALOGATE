import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GriotIcon } from "@/components/icons/GriotIcon";
import { ShieldCheck, Zap, Database, ArrowRight, History, Lock, Globe } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface GriotOnboardingModalProps {
  open: boolean;
  onClose: () => void;
}

export function GriotOnboardingModal({ open, onClose }: GriotOnboardingModalProps) {
  const [step, setStep] = useState(1);

  const completeOnboardingMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/user/complete-griot-onboarding");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      onClose();
    },
  });

  const nextStep = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      completeOnboardingMutation.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && completeOnboardingMutation.mutate()}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-background border-primary/20 shadow-2xl transition-all duration-500">
        <div className="relative">
          {/* Top Decorative Banner */}
          <div className="h-2 bg-gradient-to-r from-primary/40 via-primary to-primary/40" />

          <div className="p-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex justify-center">
                    <div className="relative group">
                      <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-primary rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                      <div className="relative p-6 bg-background rounded-full border border-primary/20">
                        <GriotIcon className="w-16 h-16 text-primary" />
                      </div>
                    </div>
                  </div>

                  <div className="text-center space-y-2">
                    <DialogTitle className="text-3xl font-bold tracking-tight text-foreground">
                      Welcome to the Record
                    </DialogTitle>
                    <DialogDescription className="text-lg italic text-muted-foreground italic">
                      "In our tradition, the Griot is the keeper of history, law, and truth. In
                      Griot, I am the living archive of your organization’s integrity."
                    </DialogDescription>
                  </div>

                  <div className="bg-muted/50 p-4 rounded-lg border border-primary/10">
                    <p className="text-sm text-center text-muted-foreground leading-relaxed">
                      My task is to ensure your story to regulators is never broken and your
                      evidence never rots. I am Griot, your System of Record.
                    </p>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Globe className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">The Sovereign Enclave is Live</h3>
                      <p className="text-sm text-muted-foreground">
                        Your dedicated Data Enclave is provisioned. Your data is physically
                        isolated, cryptographically anchored, and under your total control.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex gap-4 items-start p-3 hover:bg-muted/50 transition-colors rounded-lg">
                      <div className="mt-1 p-2 bg-emerald-500/10 rounded-md">
                        <Zap className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">Zero-Touch Evidence</h4>
                        <p className="text-xs text-muted-foreground">
                          Scanning for 2,000+ controls across 75+ frameworks automatically.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4 items-start p-3 hover:bg-muted/50 transition-colors rounded-lg">
                      <div className="mt-1 p-2 bg-amber-500/10 rounded-md">
                        <History className="w-4 h-4 text-amber-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">Epistemic Decay Protection</h4>
                        <p className="text-xs text-muted-foreground">
                          Truth thresholds prevent your compliance status from becoming stale or
                          false.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4 items-start p-3 hover:bg-muted/50 transition-colors rounded-lg">
                      <div className="mt-1 p-2 bg-blue-500/10 rounded-md">
                        <Database className="w-4 h-4 text-blue-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">Total Legal Sovereignty</h4>
                        <p className="text-xs text-muted-foreground">
                          Export your Lineage of Truth for auditors with a single cryptographic
                          proof.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6 py-4"
                >
                  <div className="text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-2">
                      <ShieldCheck className="w-10 h-10 text-emerald-500" />
                    </div>
                    <h3 className="text-2xl font-bold">You are now Guarded.</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Compliance is no longer a static PDF. It is a Lineage of Truth. I am watching.
                      The record is active.
                    </p>
                  </div>

                  <div className="flex justify-center pt-4">
                    <Button
                      className="px-12 py-6 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground group"
                      onClick={nextStep}
                      disabled={completeOnboardingMutation.isPending}
                      data-testid="button-enter-mission-control"
                    >
                      Enter Mission Control
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {step < 3 && (
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-border">
                <div className="flex gap-1">
                  {[1, 2, 3].map((s) => (
                    <div
                      key={s}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-300",
                        s === step ? "w-8 bg-primary" : "w-1.5 bg-muted-foreground/30",
                      )}
                    />
                  ))}
                </div>
                <Button
                  onClick={nextStep}
                  className="gap-2"
                  data-testid={`button-onboarding-step-${step}`}
                >
                  {step === 1 ? "Meet Griot" : "Secure Enclave"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
