import * as React from "react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { X, Send, Bot, Sparkles, MessageSquare, Zap, Shield, Globe } from "lucide-react"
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
            {/* HUD Header */}
            <div className="p-6 border-b border-border/50 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 relative">
                  <Bot className="h-5 w-5 text-emerald-500" />
                  <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-emerald-500 rounded-full border-2 border-[#09090b] shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold tracking-tight font-display">Griot Assistant</h2>
                  <p className="text-[10px] font-mono text-emerald-500/60 uppercase tracking-[0.2em]">Active Intelligence</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-muted/20">
                <X className="h-4 w-4 opacity-40 hover:opacity-100 transition-opacity" />
              </Button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 hide-scrollbar">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 mb-2">
                   <div className="px-2 py-0.5 rounded bg-emerald-500/10 text-[9px] font-bold text-emerald-500 uppercase tracking-widest border border-emerald-500/20">System initialized</div>
                </div>
                <TacticalCard glass density="compact" className="bg-emerald-500/5 border-emerald-500/10">
                   <p className="text-xs leading-relaxed text-emerald-400">
                     Greetings. I am Griot, your sovereign compliance engine. I am currently monitoring all platform telemetry across the US, Africa, and EU corridors. 
                   </p>
                </TacticalCard>
              </div>

              {children || (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <AssistantTool icon={Zap} label="Risk Profile" />
                    <AssistantTool icon={Shield} label="RLS Health" />
                    <AssistantTool icon={Globe} label="Corridor Status" />
                    <AssistantTool icon={MessageSquare} label="Audit Logs" />
                  </div>
                  
                  <div className="pt-8">
                     <p className="text-[10px] font-mono text-muted-foreground/30 uppercase tracking-widest text-center">Awaiting command input...</p>
                  </div>
                </div>
              )}
            </div>

            {/* Tactical Input Area */}
            <div className="p-6 border-t border-border/50 bg-white/[0.01]">
              <div className="relative group">
                <textarea 
                  placeholder="Execute command..."
                  className="w-full bg-white/[0.03] border border-border rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-emerald-500/40 transition-all font-mono resize-none min-h-[80px]"
                />
                <button className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 transition-colors">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between text-[10px] font-mono text-muted-foreground/30 uppercase tracking-tighter">
                 <span>Halogate Infrastructure v2.6.0</span>
                 <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-emerald-500/40" />
                    <span>Neural Link Stable</span>
                 </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function AssistantTool({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <button className="flex items-center gap-2.5 p-3 rounded-lg border border-border/50 bg-white/[0.02] hover:bg-white/[0.05] hover:border-border transition-all group">
      <Icon className="h-4 w-4 text-muted-foreground/40 group-hover:text-emerald-500 transition-colors" />
      <span className="text-[11px] font-medium text-muted-foreground/70 group-hover:text-foreground/80">{label}</span>
    </button>
  )
}
