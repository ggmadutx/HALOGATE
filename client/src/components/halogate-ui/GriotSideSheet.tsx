import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  MessageSquare,
  Zap,
  Shield,
  Globe,
  Loader2,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface GriotSideSheetProps {
  open: boolean;
  onClose: () => void;
  corridorId?: string | null;
  corridorLabel?: string;
}

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface Conversation {
  id: number;
  title: string;
}

export function GriotSideSheet({ open, onClose, corridorId, corridorLabel }: GriotSideSheetProps) {
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();

  const { data: messages } = useQuery<Message[]>({
    queryKey: ["/api/ai-assistant/conversations", conversationId, "messages"],
    enabled: !!conversationId,
    refetchInterval: false,
  });

  const displayMessages = conversationId ? (messages ?? localMessages) : localMessages;

  const createConversation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ai-assistant/conversations", {
        title: "Griot Chat",
      });
      return res.json();
    },
    onSuccess: (data) => {
      setConversationId(data.id);
    },
  });

  const sendMessage = useMutation({
    mutationFn: async ({ message, convId }: { message: string; convId: number | null }) => {
      const res = await apiRequest("POST", "/api/ai-assistant/chat", {
        message,
        conversationId: convId,
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data?.conversationId && !conversationId) {
        setConversationId(data.conversationId);
      }
      const targetConvId = data?.conversationId || conversationId;
      if (targetConvId) {
        queryClient.invalidateQueries({
          queryKey: ["/api/ai-assistant/conversations", targetConvId, "messages"],
        });
      }
    },
    onError: () => {
      setLocalMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: "assistant",
          content:
            "I'm having trouble reaching the AI service right now. Please try again in a moment, or check that your session is still active.",
          createdAt: new Date().toISOString(),
        },
      ]);
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayMessages, sendMessage.isPending]);

  useEffect(() => {
    if (open && textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 300);
    }
  }, [open]);

  const handleSend = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || sendMessage.isPending) return;

    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: msg,
      createdAt: new Date().toISOString(),
    };
    setLocalMessages((prev) => [...prev, userMsg]);
    setInput("");

    let activeConvId = conversationId;
    if (!activeConvId) {
      try {
        const res = await apiRequest("POST", "/api/ai-assistant/conversations", {
          title: msg.slice(0, 50),
        });
        const data = await res.json();
        activeConvId = data.id;
        setConversationId(data.id);
      } catch {
        setLocalMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: "assistant",
            content: "I'm having trouble connecting right now. Please try again in a moment.",
            createdAt: new Date().toISOString(),
          },
        ]);
        return;
      }
    }

    sendMessage.mutate({ message: msg, convId: activeConvId! });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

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
    };
    handleSend(prompts[label] || `Tell me about ${label}`);
  };

  const hasMessages = displayMessages.length > 0;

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
            transition={{ type: "spring", damping: 28, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[480px] bg-background border-l border-border z-[101] shadow-2xl flex flex-col"
          >
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-background/80 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <GriotAvatar />
                <div className="leading-tight">
                  <h2 className="text-sm font-semibold tracking-tight">Griot</h2>
                  <p className="text-[11px] text-muted-foreground">
                    {corridorId && corridorLabel
                      ? `${corridorLabel} corridor`
                      : "Compliance assistant"}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="rounded-full h-8 w-8"
                data-testid="button-griot-close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto">
              {!hasMessages ? (
                <div className="px-6 py-10 flex flex-col items-center text-center">
                  <div className="h-12 w-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4">
                    <Sparkles className="h-5 w-5 text-amber-500" />
                  </div>
                  <h3 className="text-base font-semibold tracking-tight mb-1.5">
                    How can I help today?
                  </h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed max-w-[320px] mb-6">
                    {corridorId && corridorLabel
                      ? `Ask about frameworks, evidence gaps, or regulatory deadlines for the ${corridorLabel} corridor.`
                      : "Ask about your frameworks, evidence gaps, or any regulatory deadlines you need to plan around."}
                  </p>
                  <div className="w-full grid grid-cols-2 gap-2">
                    <SuggestionChip
                      icon={Zap}
                      label="Risk profile"
                      onClick={() => handleQuickAction("Risk Profile")}
                    />
                    <SuggestionChip
                      icon={Shield}
                      label="Evidence gaps"
                      onClick={() => handleQuickAction("Evidence Gaps")}
                    />
                    <SuggestionChip
                      icon={Globe}
                      label="Corridor status"
                      onClick={() => handleQuickAction("Corridor Status")}
                    />
                    <SuggestionChip
                      icon={MessageSquare}
                      label="Audit prep"
                      onClick={() => handleQuickAction("Audit Prep")}
                    />
                  </div>
                </div>
              ) : (
                <div className="px-5 py-5 space-y-6">
                  {displayMessages.map((msg) => (
                    <MessageRow key={msg.id} message={msg} />
                  ))}
                  {sendMessage.isPending && (
                    <div className="flex items-start gap-3">
                      <GriotInlineAvatar />
                      <div className="flex items-center gap-1.5 pt-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500/60 animate-pulse" />
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500/60 animate-pulse [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500/60 animate-pulse [animation-delay:300ms]" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-4 pt-3 pb-4 border-t border-border bg-background">
              <div className="relative rounded-2xl border border-border bg-muted/40 focus-within:border-amber-500/50 focus-within:bg-background transition-colors">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message Griot…"
                  rows={1}
                  className="w-full bg-transparent px-4 py-3 pr-12 text-sm text-foreground focus:outline-none resize-none min-h-[48px] max-h-[160px] placeholder:text-muted-foreground/60"
                  data-testid="input-griot-message"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || sendMessage.isPending}
                  className={cn(
                    "absolute bottom-2 right-2 h-8 w-8 flex items-center justify-center rounded-lg transition-all",
                    input.trim() && !sendMessage.isPending
                      ? "bg-amber-500 text-black hover:bg-amber-400 shadow-sm"
                      : "bg-muted text-muted-foreground/50 cursor-not-allowed",
                  )}
                  data-testid="button-griot-send"
                  aria-label="Send message"
                >
                  {sendMessage.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="text-[10.5px] text-muted-foreground/70 text-center mt-2 leading-tight">
                Griot can make mistakes. Verify regulatory citations before relying on them.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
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
  );
}

function GriotInlineAvatar() {
  return (
    <div className="h-7 w-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
    </div>
  );
}

function SuggestionChip({
  icon: Icon,
  label,
  onClick,
}: {
  icon: any;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border bg-card hover:bg-muted/50 hover:border-amber-500/40 transition-all group text-left"
      data-testid={`button-griot-suggestion-${label.toLowerCase().replace(/\s/g, "-")}`}
    >
      <Icon className="h-3.5 w-3.5 text-muted-foreground/60 group-hover:text-amber-500 transition-colors shrink-0" />
      <span className="text-[12.5px] font-medium text-foreground/80 group-hover:text-foreground transition-colors truncate">
        {label}
      </span>
    </button>
  );
}

function MessageRow({
  message,
}: {
  message: { id: number; role: "user" | "assistant"; content: string };
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard failures (insecure context, etc.)
    }
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end" data-testid="griot-message-user">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-3.5 py-2 text-[13.5px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-3" data-testid="griot-message-assistant">
      <GriotInlineAvatar />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-[12px] font-semibold text-foreground">Griot</span>
        </div>
        <div className="prose prose-sm dark:prose-invert max-w-none text-[13.5px] leading-[1.65] text-foreground prose-p:my-2 prose-p:leading-[1.65] prose-p:first:mt-0 prose-p:last:mb-0 prose-headings:hidden prose-ul:my-2 prose-ul:pl-5 prose-ol:my-2 prose-ol:pl-5 prose-li:my-1 prose-li:marker:text-muted-foreground/60 prose-strong:font-semibold prose-strong:text-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[12px] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none prose-pre:bg-muted prose-pre:text-[12px] prose-pre:p-3 prose-pre:rounded-lg prose-a:text-amber-600 dark:prose-a:text-amber-400 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-amber-500/40 prose-blockquote:text-muted-foreground prose-hr:hidden">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
        </div>
        <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-1.5 py-1 rounded text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            data-testid="button-griot-copy"
            aria-label="Copy message"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
