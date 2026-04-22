import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Send, MessageSquare, Zap, Shield, Globe, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiRequest } from "@/lib/queryClient"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

interface GriotSideSheetProps {
  open: boolean
  onClose: () => void
  corridorId?: string | null
  corridorLabel?: string
}

interface Message {
  id: number
  role: "user" | "assistant"
  content: string
  createdAt: string
}

interface Conversation {
  id: number
  title: string
}

export function GriotSideSheet({ open, onClose, corridorId, corridorLabel }: GriotSideSheetProps) {
  const [input, setInput] = useState("")
  const [conversationId, setConversationId] = useState<number | null>(null)
  const [localMessages, setLocalMessages] = useState<Message[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const queryClient = useQueryClient()

  const { data: messages } = useQuery<Message[]>({
    queryKey: ["/api/ai-assistant/conversations", conversationId, "messages"],
    enabled: !!conversationId,
    refetchInterval: false,
  })

  const displayMessages = conversationId ? (messages ?? localMessages) : localMessages

  const createConversation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ai-assistant/conversations", {
        title: "Griot Chat"
      })
      return res.json()
    },
    onSuccess: (data) => {
      setConversationId(data.id)
    }
  })

  const sendMessage = useMutation({
    mutationFn: async ({ message, convId }: { message: string; convId: number | null }) => {
      const res = await apiRequest("POST", "/api/ai-assistant/chat", {
        message,
        conversationId: convId,
      })
      return res.json()
    },
    onSuccess: (data) => {
      if (data?.conversationId && !conversationId) {
        setConversationId(data.conversationId)
      }
      const targetConvId = data?.conversationId || conversationId
      if (targetConvId) {
        queryClient.invalidateQueries({
          queryKey: ["/api/ai-assistant/conversations", targetConvId, "messages"]
        })
      }
    },
    onError: () => {
      setLocalMessages(prev => [...prev, {
        id: Date.now() + 2,
        role: "assistant",
        content: "I'm having trouble reaching the AI service right now. Please try again in a moment, or check that your session is still active.",
        createdAt: new Date().toISOString()
      }])
    }
  })

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [displayMessages, sendMessage.isPending])

  useEffect(() => {
    if (open && textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 300)
    }
  }, [open])

  const handleSend = async (text?: string) => {
    const msg = (text || input).trim()
    if (!msg || sendMessage.isPending) return

    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: msg,
      createdAt: new Date().toISOString()
    }
    setLocalMessages(prev => [...prev, userMsg])
    setInput("")

    let activeConvId = conversationId
    if (!activeConvId) {
      try {
        const res = await apiRequest("POST", "/api/ai-assistant/conversations", {
          title: msg.slice(0, 50)
        })
        const data = await res.json()
        activeConvId = data.id
        setConversationId(data.id)
      } catch {
        setLocalMessages(prev => [...prev, {
          id: Date.now() + 1,
          role: "assistant",
          content: "I'm having trouble connecting right now. Please try again in a moment.",
          createdAt: new Date().toISOString()
        }])
        return
      }
    }

    sendMessage.mutate({ message: msg, convId: activeConvId! })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleQuickAction = (label: string) => {
    const corridor = corridorId && corridorLabel ? corridorLabel : null;
    const prompts: Record<string, string> = {
      "Risk Profile": corridor
        ? `Give me a summary of my current compliance risk profile for the ${corridor} corridor.`
        : "Give me a summary of my current compliance risk profile across all active corridors.",
      "Evidence Gaps": corridor
        ? `What are the most critical evidence gaps I need to close for the ${corridor} corridor?`
        : "What are the most critical evidence gaps I need to close for my upcoming audit?",
      "Corridor Status": corridor
        ? `What's the current status of my ${corridor} corridor? What controls need the most attention?`
        : "What's the current status of my Africa-EU-US compliance corridors? Which ones need attention?",
      "Audit Prep": corridor
        ? `Help me prepare for my next audit on the ${corridor} corridor — what are the top priorities?`
        : "Help me prepare for my next audit — what are the top priorities I should focus on?",
    }
    handleSend(prompts[label] || `Tell me about ${label}`)
  }

  const hasMessages = displayMessages.length > 0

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
            className="fixed right-0 top-0 bottom-0 w-full max-w-[420px] bg-background border-l border-border z-[101] shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <GriotAvatar />
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">Griot</h2>
                  <p className="text-[10px] text-amber-500/80 tracking-wide">Your compliance guide</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="rounded-lg bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/10 dark:border-amber-500/20 p-3.5">
                {corridorId && corridorLabel ? (
                  <p className="text-xs leading-relaxed text-foreground/80">
                    Hi — I'm Griot. You're currently focused on the <strong className="text-foreground">{corridorLabel}</strong> corridor. Ask me about your frameworks, evidence gaps, or regulatory requirements for this corridor.
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-foreground/80">
                    Hi — I'm Griot, here to help you navigate compliance across your active corridors. Ask me anything about your frameworks, evidence, or regulatory requirements.
                  </p>
                )}
              </div>

              {!hasMessages && (
                <div className="space-y-3">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Quick actions</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <AssistantTool icon={Zap} label="Risk Profile" onClick={() => handleQuickAction("Risk Profile")} />
                    <AssistantTool icon={Shield} label="Evidence Gaps" onClick={() => handleQuickAction("Evidence Gaps")} />
                    <AssistantTool icon={Globe} label="Corridor Status" onClick={() => handleQuickAction("Corridor Status")} />
                    <AssistantTool icon={MessageSquare} label="Audit Prep" onClick={() => handleQuickAction("Audit Prep")} />
                  </div>
                </div>
              )}

              {displayMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground whitespace-pre-wrap"
                        : "bg-muted text-foreground"
                    )}
                    data-testid={`griot-message-${msg.role}`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-p:leading-relaxed prose-headings:mt-3 prose-headings:mb-2 prose-headings:font-semibold prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-strong:font-semibold prose-strong:text-foreground prose-code:bg-background/60 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:before:content-none prose-code:after:content-none prose-pre:bg-background/60 prose-pre:text-xs prose-a:text-amber-500 prose-a:no-underline hover:prose-a:underline">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}

              {sendMessage.isPending && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-xl px-4 py-3 flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
                    <span className="text-xs text-muted-foreground">Griot is thinking...</span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-border">
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Griot..."
                  className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 pr-12 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/40 transition-all resize-none min-h-[56px] max-h-[120px] placeholder:text-muted-foreground/50"
                  data-testid="input-griot-message"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || sendMessage.isPending}
                  className={cn(
                    "absolute bottom-3 right-3 p-1.5 rounded-lg transition-colors",
                    input.trim() && !sendMessage.isPending
                      ? "bg-amber-500 text-black hover:bg-amber-400"
                      : "bg-muted text-muted-foreground cursor-not-allowed"
                  )}
                  data-testid="button-griot-send"
                >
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
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          fill="currentColor"
          className="text-amber-400"
          d="M10 0h4v24h-4z M0 10h24v4H0z M3 2h7v2H3z M3 6h7v2H3z M14 2h7v2h-7z M14 6h7v2h-7z M3 16h7v2H3z M3 20h7v2H3z M14 16h7v2h-7z M14 20h7v2h-7z M2 3h2v7H2z M6 3h2v7H6z M2 14h2v7H2z M6 14h2v7H6z M16 3h2v7h-2z M20 3h2v7h-2z M16 14h2v7h-2z M20 14h2v7h-2z"
        />
      </svg>
      <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-amber-500 rounded-full border-2 border-background" />
    </div>
  )
}

function AssistantTool({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 p-3 rounded-lg border border-border bg-muted/30 hover:bg-muted/60 hover:border-amber-500/30 transition-all group text-left"
      data-testid={`button-griot-tool-${label.toLowerCase().replace(/\s/g, "-")}`}
    >
      <Icon className="h-4 w-4 text-muted-foreground/60 group-hover:text-amber-500 transition-colors" />
      <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>
    </button>
  )
}
