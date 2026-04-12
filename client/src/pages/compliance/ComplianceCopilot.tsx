import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, getCsrfToken, fetchWithCsrf} from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
 Sidebar,
 SidebarContent,
 SidebarGroup,
 SidebarGroupContent,
 SidebarGroupLabel,
 SidebarHeader,
 SidebarMenu,
 SidebarMenuButton,
 SidebarMenuItem,
 SidebarProvider,
 SidebarTrigger} from "@/components/ui/sidebar";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuSeparator,
 DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import {
 AlertDialog,
 AlertDialogAction,
 AlertDialogCancel,
 AlertDialogContent,
 AlertDialogDescription,
 AlertDialogFooter,
 AlertDialogHeader,
 AlertDialogTitle} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import CitationRenderer from "@/components/ai/CitationRenderer";
import {
  Plus,
  Send,
  Loader2,
  Bot,
  User,
  MessageSquare,
  MoreHorizontal,
  Trash2,
  RotateCcw,
  Archive,
  Search,
  Pencil,
  Sparkles,
  Shield,
  Check,
  X,
  Clock,
  AlertTriangle,
  FileText
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { SovereignAffirmationModal } from "@/components/compliance/SovereignAffirmationModal";
import { useLocation } from "wouter";
import { Separator } from "@/components/ui/separator";

interface Citation {
 regulation: string;
 articleCode: string;
 rawMatch: string;
 valid: boolean;
 internalUrl?: string;
 externalUrl: string;
}

interface ConversationItem {
 id: number;
 title: string | null;
 status: string;
 createdAt: string;
 updatedAt: string;
}

interface MessageItem {
 id: number;
 conversationId: number;
 role: string;
 content: string | null;
 createdAt: string;
}

interface ChatMessage {
 id: string;
 role: "user" | "assistant";
 content: string;
 timestamp: string;
 citations?: Citation[];
}

const categoryConfig = [
 { key: "regulatory_qa", label: "Regulatory Q&A", icon: Search, prompt: "Ask about any regulation, directive, or standard..." },
 { key: "gap_analysis", label: "Gap Analysis", icon: AlertTriangle, prompt: "Describe your current compliance posture for gap analysis..." },
 { key: "policy_drafting", label: "Policy Drafting", icon: FileText, prompt: "What type of policy would you like to draft?" },
 { key: "audit_prep", label: "Audit Preparation", icon: Shield, prompt: "What audit are you preparing for?" },
];

const sidebarStyle = {
 "--sidebar-width": "18rem",
 "--sidebar-width-icon": "3rem"} as React.CSSProperties;

export default function ComplianceCopilot() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeCategory, setActiveCategory] = useState(categoryConfig[0]);
  const [messageInput, setMessageInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [conversationToDelete, setConversationToDelete] = useState<number | null>(null);
  const [hasAffirmed, setHasAffirmed] = useState(() => {
    return sessionStorage.getItem("griot_sovereign_affirmation") === "true";
  });
  const [showAffirmation, setShowAffirmation] = useState(!hasAffirmed);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, streamingContent, scrollToBottom]);

  const { data: conversations = [], isLoading: isLoadingConversations, isError: isErrorConversations } = useQuery<ConversationItem[]>({
    queryKey: ["/api/conversations"],
    queryFn: async () => {
      const res = await fetch("/api/conversations", { credentials: "include" });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
    }
  });

  const activeConversations = conversations.filter(c => c.status === "active");

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/conversations/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (selectedConversationId === id) {
        setSelectedConversationId(null);
        setChatMessages([]);
      }
      toast({ title: "Conversation deleted" });
    }
  });

  const archiveMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PATCH", `/api/conversations/${id}/archive`);
      return res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (selectedConversationId === id) {
        setSelectedConversationId(null);
        setChatMessages([]);
      }
      toast({ title: "Conversation archived" });
    }
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/conversations");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setSelectedConversationId(null);
      setChatMessages([]);
      toast({ title: "Active conversations cleared" });
    }
  });

  const loadConversation = useCallback(async (id: number) => {
    try {
      const res = await fetch(`/api/conversations/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setSelectedConversationId(id);
      setChatMessages(
        (data.messages || []).map((m: MessageItem) => ({
          id: `msg-${m.id}`,
          role: m.role as "user" | "assistant",
          content: m.content || "",
          timestamp: m.createdAt
        }))
      );
    } catch {
      toast({ title: "Failed to load conversation", variant: "destructive" });
    }
  }, [toast]);

  useEffect(() => {
    if (selectedConversationId) {
      loadConversation(selectedConversationId);
    }
  }, [selectedConversationId, loadConversation]);

  const startNewConversation = () => {
    setSelectedConversationId(null);
    setChatMessages([]);
    setMessageInput("");
    inputRef.current?.focus();
  };

  const createConversation = async (firstMessage: string): Promise<number> => {
    const title = firstMessage.length > 60 ? firstMessage.slice(0, 60) + "..." : firstMessage;
    const res = await apiRequest("POST", "/api/conversations", { title });
    const data = await res.json();
    return data.id;
  };

  const sendMessage = async () => {
    const content = messageInput.trim();
    if (!content || isStreaming || !hasAffirmed) return;

    setMessageInput("");
    setIsStreaming(true);
    setStreamingContent("");

    let convId = selectedConversationId;

    try {
      if (!convId) {
        convId = await createConversation(content);
        setSelectedConversationId(convId);
      }

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        timestamp: new Date().toISOString()
      };
      setChatMessages((prev) => [...prev, userMessage]);

      const token = await getCsrfToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["x-csrf-token"] = token;

      const response = await fetchWithCsrf(`/api/conversations/${convId}/messages`, {
        method: "POST",
        headers,
        body: JSON.stringify({ content }),
        credentials: "include"
      });

      if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let accumulated = "";
      let finalCitations: Citation[] | undefined;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.done) {
              if (parsed.citations) finalCitations = parsed.citations;
            } else if (parsed.content) {
              accumulated += parsed.content;
              setStreamingContent(accumulated);
            }
          } catch { /* skip malformed lines */ }
        }
      }

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: accumulated,
        timestamp: new Date().toISOString(),
        citations: finalCitations
      };
      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      toast({ title: "Failed to send message", description: error?.message, variant: "destructive" });
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const executeDelete = () => {
    if (conversationToDelete !== null) {
      deleteMutation.mutate(conversationToDelete);
    }
    setDeleteDialogOpen(false);
    setConversationToDelete(null);
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background w-full overflow-hidden">
        <SovereignAffirmationModal
          isOpen={showAffirmation}
          moduleName="Griot: The Living Archive"
          onConfirm={() => {
            setHasAffirmed(true);
            setShowAffirmation(false);
            sessionStorage.setItem("griot_sovereign_affirmation", "true");
          }}
          onCancel={() => {
            setLocation("/dashboard");
          }}
        />
        
        {hasAffirmed && (
          <>
            <Sidebar collapsible="icon" className="border-r">
              <SidebarHeader className="p-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-sm truncate">Griot</h2>
                    <p className="text-[10px] text-muted-foreground truncate">Living Archive Co-pilot</p>
                  </div>
                </div>
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup>
                  <div className="px-3 py-2">
                    <Button 
                      onClick={startNewConversation}
                      className="w-full justify-start gap-2 h-9"
                      variant="outline"
                      data-testid="button-new-chat"
                    >
                      <Plus className="h-4 w-4" />
                      New Archive Query
                    </Button>
                  </div>
                </SidebarGroup>

                <SidebarGroup>
                  <SidebarGroupLabel className="px-4 text-[10px] uppercase tracking-wider font-bold text-muted-foreground/70">
                    Active Conversations
                    {conversations && (
                      <Badge variant="secondary" className="ml-2 h-4 px-1 text-[9px] min-w-[1.25rem] justify-center">
                        {conversations.filter(c => c.status === "active").length}
                      </Badge>
                    )}
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {activeConversations?.map((conv) => (
                        <SidebarMenuItem key={conv.id}>
                          <SidebarMenuButton 
                            isActive={selectedConversationId === conv.id}
                            onClick={() => setSelectedConversationId(conv.id)}
                            className="group h-10 px-4"
                            data-testid={`conv-${conv.id}`}
                          >
                            <MessageSquare className="h-4 w-4 shrink-0" />
                            <span className="truncate flex-1 text-xs">
                              {conv.title || "Untitled Query"}
                            </span>
                            {conv.updatedAt && (new Date().getTime() - new Date(conv.updatedAt).getTime() > 24 * 60 * 60 * 1000) && (
                              <Badge variant="outline" className="ml-auto bg-amber-500/10 text-amber-500 border-amber-500/20 px-1 py-0 h-3.5 text-[8px] animate-pulse">
                                Stale
                              </Badge>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>

            <div className="flex-1 flex flex-col min-w-0 bg-background/50 backdrop-blur-sm relative">
              <div className="h-14 border-b flex items-center justify-between px-4 bg-background/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <SidebarTrigger />
                  <Separator orientation="vertical" className="h-4" />
                  <div>
                    <h1 className="text-sm font-semibold text-foreground">
                      {selectedConversationId ? 
                        activeConversations?.find(c => c.id === selectedConversationId)?.title || "Current Archive Session" : 
                        "Griot Intelligence"
                      }
                      {selectedConversationId && activeConversations?.find(c => c.id === selectedConversationId)?.updatedAt && 
                       (new Date().getTime() - new Date(activeConversations?.find(c => c.id === selectedConversationId)!.updatedAt).getTime() > 24 * 60 * 60 * 1000) && (
                        <Badge variant="outline" className="ml-2 bg-amber-500/10 text-amber-500 border-amber-500/20 px-1.5 py-0.5 text-[9px]">
                          Epistemic Decay: Stale
                        </Badge>
                      )}
                    </h1>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {selectedConversationId && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-chat-options">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem 
                          onClick={() => archiveMutation.mutate(selectedConversationId)}
                          className="gap-2 text-xs"
                          data-testid="button-archive-chat"
                        >
                          <Archive className="h-3.5 w-3.5" />
                          Archive Conversation
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => {
                            setConversationToDelete(selectedConversationId);
                            setDeleteDialogOpen(true);
                          }}
                          className="gap-2 text-xs text-destructive focus:text-destructive"
                          data-testid="button-delete-chat"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Permanently
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => setClearDialogOpen(true)}
                    data-testid="button-clear-all"
                  >
                    <RotateCcw className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>

              <div className="flex-1 flex flex-col relative overflow-hidden">
                {!selectedConversationId ? (
                  <div className="flex-1 flex items-center justify-center p-6">
                    <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                      <div className="text-center space-y-4">
                        <div className="inline-flex p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 shadow-xl shadow-emerald-500/5 mb-2">
                          <Bot className="h-10 w-10 text-emerald-500" />
                        </div>
                        <div className="space-y-1">
                          <h2 className="text-2xl font-bold tracking-tight text-foreground">Griot: The Living Archive</h2>
                          <p className="text-zinc-500 text-sm max-w-xs mx-auto">
                            Access real-time global regulatory intelligence and automated compliance oversight.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 text-center mb-4">
                          Select a Power Module to Begin
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                          {categoryConfig.map((cat) => {
                            const Icon = cat.icon;
                            return (
                              <button
                                key={cat.key}
                                onClick={() => setActiveCategory(cat)}
                                className={`flex items-start gap-3 p-3 rounded-xl border text-left text-sm transition-all hover:bg-zinc-900/50 hover:border-emerald-500/30 group ${
                                  activeCategory.key === cat.key ? "border-emerald-500 bg-emerald-500/5" : "bg-card/50 border-zinc-800"
                                }`}
                                data-testid={`category-${cat.key}`}
                              >
                                <div className={`p-2 rounded-lg transition-colors ${
                                  activeCategory.key === cat.key ? "bg-emerald-500/20 text-emerald-500" : "bg-zinc-800 text-zinc-500 group-hover:text-zinc-300"
                                }`}>
                                  <Icon className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-xs text-foreground">{cat.label}</p>
                                  <p className="text-[10px] text-zinc-500 mt-1 line-clamp-2 leading-relaxed">{cat.prompt}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      
                      <div className="pt-4 border-t border-zinc-900">
                        <div className="flex items-center justify-between text-[10px] text-zinc-500 px-1">
                          <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> System of Record</span>
                          <span className="flex items-center gap-1"><Sparkles className="h-3 w-3" /> AI Integrity Active</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <ScrollArea className="flex-1 chat-scroll-area">
                    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
                      {chatMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300 ${msg.role === "user" ? "justify-end" : ""}`}
                          data-testid={`message-${msg.id}`}
                        >
                          {msg.role === "assistant" && (
                            <div className="flex-shrink-0 mt-1">
                              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                <Bot className="h-5 w-5 text-emerald-400" />
                              </div>
                            </div>
                          )}
                          <div
                            className={`rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                              msg.role === "user"
                                ? "bg-emerald-500 text-black font-medium max-w-[80%]"
                                : "bg-zinc-900/50 border border-zinc-800 text-zinc-200 max-w-[85%]"
                            }`}
                            data-testid={`message-content-${msg.role}`}
                          >
                            {msg.role === "assistant" ? (
                              <CitationRenderer message={msg.content} citations={msg.citations} />
                            ) : (
                              msg.content
                            )}
                            <div className={`text-[9px] mt-2 opacity-50 flex items-center gap-1 ${msg.role === "user" ? "justify-end" : ""}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {format(new Date(msg.timestamp), "HH:mm")}
                              {new Date().getTime() - new Date(msg.timestamp).getTime() > 24 * 60 * 60 * 1000 && (
                                <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20 px-1 py-0 h-3 text-[8px] ml-1">
                                  Stale
                                </Badge>
                              )}
                            </div>
                          </div>
                          {msg.role === "user" && (
                            <div className="flex-shrink-0 mt-1">
                              <div className="h-8 w-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                                <User className="h-4 w-4 text-zinc-400" />
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                      {isStreaming && (
                        <div className="flex gap-4" data-testid="streaming-indicator">
                          <div className="flex-shrink-0 mt-1">
                            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                              <Bot className="h-5 w-5 text-emerald-400" />
                            </div>
                          </div>
                          <div className="rounded-2xl p-4 max-w-[85%] text-sm leading-relaxed bg-zinc-900/50 border border-zinc-800 text-zinc-200 animate-pulse">
                            {streamingContent ? (
                              <CitationRenderer message={streamingContent} />
                            ) : (
                              <span className="flex items-center gap-3 text-zinc-400 italic">
                                <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                                Synchronizing Archive...
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>
                )}
              </div>

              <div className="border-t bg-background/50 backdrop-blur-md p-4">
                <div className="max-w-3xl mx-auto">
                  <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 to-emerald-500/0 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500"></div>
                    <div className="relative flex gap-3 items-end bg-zinc-900/80 border border-zinc-800 rounded-2xl p-2 transition-all group-focus-within:border-emerald-500/50 group-focus-within:bg-zinc-900 shadow-2xl">
                      <Textarea
                        ref={inputRef}
                        placeholder={activeCategory.prompt}
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isStreaming || !hasAffirmed}
                        className="min-h-[48px] max-h-[200px] resize-none text-sm bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-zinc-600 py-3 pl-2"
                        rows={1}
                        data-testid="input-message"
                      />
                      <Button
                        onClick={sendMessage}
                        disabled={!messageInput.trim() || isStreaming || !hasAffirmed}
                        size="icon"
                        className="h-10 w-10 shrink-0 rounded-xl bg-emerald-500 text-black hover:bg-emerald-400 transition-all hover:scale-105 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:scale-100"
                        data-testid="button-send"
                      >
                        {isStreaming ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-3">
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                      Cryptographic Evidence Anchored in Bitcoin
                    </p>
                    <Separator orientation="vertical" className="h-2 bg-zinc-800" />
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                      24h Epistemic Freshness Guaranteed
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogContent className="bg-zinc-950 border-zinc-800">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-zinc-100">Delete conversation?</AlertDialogTitle>
                  <AlertDialogDescription className="text-zinc-400">
                    This action cannot be undone. The conversation and all its messages will be permanently purged from the archive.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-zinc-900 text-zinc-100 border-zinc-800 hover:bg-zinc-800" data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={executeDelete}
                    className="bg-red-500 text-black hover:bg-red-400"
                    data-testid="button-confirm-delete"
                  >
                    Purge Record
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
              <AlertDialogContent className="bg-zinc-950 border-zinc-800">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-zinc-100">Clear active conversations?</AlertDialogTitle>
                  <AlertDialogDescription className="text-zinc-400">
                    This will permanently delete all active conversations and their messages. Archived records will remain intact.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-zinc-900 text-zinc-100 border-zinc-800 hover:bg-zinc-800" data-testid="button-cancel-clear">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      clearAllMutation.mutate();
                      setClearDialogOpen(false);
                    }}
                    className="bg-red-500 text-black hover:bg-red-400"
                    data-testid="button-confirm-clear"
                  >
                    Clear All Active
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>
    </SidebarProvider>
  );
}
