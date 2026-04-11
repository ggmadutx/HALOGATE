import { motion, AnimatePresence } from "framer-motion"
import { X, Send, MessageSquare, Zap, Shield, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TacticalCard } from "./TacticalCard"

interface GriotSideSheetProps {
  open: boolean
  onClose: () => void
  children?: React.ReactNode
}

export function GriotSideSheet({ open, onClose, children }: GriotSideSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[420px] bg-[#09090b] border-l border-border/50 z-[101] shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <GriotAvatar />
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">Griot</h2>
                  <p className="text-[10px] text-amber-500/60 tracking-wide">Your compliance guide</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-muted/20 h-8 w-8">
                <X className="h-4 w-4 opacity-40 hover:opacity-100 transition-opacity" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 hide-scrollbar">
              <TacticalCard glass density="compact" className="bg-amber-500/5 border-amber-500/10">
                <p className="text-xs leading-relaxed text-amber-200/80">
                  Hi — I'm Griot, here to help you navigate compliance across your active corridors. Ask me anything about your frameworks, evidence, or regulatory requirements.
                </p>
              </TacticalCard>

              {children || (
                <div className="space-y-4">
                  <p className="text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">Quick actions</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <AssistantTool icon={Zap} label="Risk Profile" />
                    <AssistantTool icon={Shield} label="Evidence Gaps" />
                    <AssistantTool icon={Globe} label="Corridor Status" />
                    <AssistantTool icon={MessageSquare} label="Audit Prep" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-border/50 bg-white/[0.01]">
              <div className="relative">
                <textarea
                  placeholder="Ask Griot..."
                  className="w-full bg-white/[0.03] border border-border rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-amber-500/40 transition-all resize-none min-h-[72px] placeholder:text-muted-foreground/30"
                />
                <button className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-amber-500 text-black hover:bg-amber-400 transition-colors" data-testid="button-griot-send">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function GriotAvatar() {
  return (
    <div className="h-9 w-9 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 relative">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 2C5.8 2 4 3.8 4 6c0 1.4.7 2.6 1.8 3.4L5 14h6l-.8-4.6C11.3 8.6 12 7.4 12 6c0-2.2-1.8-4-4-4z" fill="currentColor" className="text-amber-400" opacity="0.9" />
        <path d="M6.5 14h3l-.3-1.5h-2.4L6.5 14z" fill="currentColor" className="text-amber-300" opacity="0.6" />
      </svg>
      <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-amber-500 rounded-full border-2 border-[#09090b]" />
    </div>
  )
}

function AssistantTool({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <button className="flex items-center gap-2.5 p-3 rounded-lg border border-border/50 bg-white/[0.02] hover:bg-white/[0.05] hover:border-amber-500/30 transition-all group" data-testid={`button-griot-tool-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <Icon className="h-4 w-4 text-muted-foreground/40 group-hover:text-amber-400 transition-colors" />
      <span className="text-[11px] font-medium text-muted-foreground/70 group-hover:text-foreground/80">{label}</span>
    </button>
  )
}
