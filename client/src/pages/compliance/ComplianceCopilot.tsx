import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, getCsrfToken } from "@/lib/queryClient";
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
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import CitationRenderer from "@/components/ai/CitationRenderer";
import {
  Bot,
  MessageSquare,
  Send,
  Plus,
  MoreHorizontal,
  Archive,
  Trash2,
  RotateCcw,
  Search,
  Loader2,
  User,
  Sparkles,
  AlertTriangle,
  FileText,
  Shield,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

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
  "--sidebar-width-icon": "3rem",
} as React.CSSProperties;

export default function ComplianceCopilot() {
  const { toast } = useToast();
  const [showArchived, setShowArchived] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<number | null>(null);
  const [editTitleValue, setEditTitleValue] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, streamingContent, scrollToBottom]);

  const { data: activeConversations = [], isLoading: isLoadingActive } = useQuery<ConversationItem[]>({
    queryKey: ["/api/conversations", "active"],
    queryFn: async () => {
      const res = await fetch("/api/conversations?status=active", { credentials: "include" });
      return res.json();
    },
  });

  const { data: archivedConversations = [], isLoading: isLoadingArchived } = useQuery<ConversationItem[]>({
    queryKey: ["/api/conversations", "archived"],
    queryFn: async () => {
      const res = await fetch("/api/conversations?status=archived", { credentials: "include" });
      return res.json();
    },
    enabled: showArchived,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/conversations/${id}`);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (activeConversationId === id) {
        setActiveConversationId(null);
        setChatMessages([]);
      }
      toast({ title: "Conversation deleted" });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PATCH", `/api/conversations/${id}/archive`);
      return res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (activeConversationId === id) {
        setActiveConversationId(null);
        setChatMessages([]);
      }
      toast({ title: "Conversation archived" });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PATCH", `/api/conversations/${id}/restore`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({ title: "Conversation restored" });
    },
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/conversations");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setActiveConversationId(null);
      setChatMessages([]);
      toast({ title: "Active conversations cleared" });
    },
  });

  const renameMutation = useMutation({
    mutationFn: async ({ id, title }: { id: number; title: string }) => {
      const res = await apiRequest("PATCH", `/api/conversations/${id}`, { title });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setEditingTitle(null);
      toast({ title: "Conversation renamed" });
    },
  });

  const loadConversation = useCallback(async (id: number) => {
    try {
      const res = await fetch(`/api/conversations/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setActiveConversationId(id);
      setChatMessages(
        (data.messages || []).map((m: MessageItem) => ({
          id: `msg-${m.id}`,
          role: m.role as "user" | "assistant",
          content: m.content || "",
          timestamp: m.createdAt,
        }))
      );
    } catch {
      toast({ title: "Failed to load conversation", variant: "destructive" });
    }
  }, [toast]);

  const startNewChat = () => {
    setActiveConversationId(null);
    setChatMessages([]);
    setMessageInput("");
    setSelectedCategory(null);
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
    if (!content || isStreaming) return;

    setMessageInput("");
    setIsStreaming(true);
    setStreamingContent("");

    let convId = activeConversationId;

    try {
      if (!convId) {
        convId = await createConversation(content);
        setActiveConversationId(convId);
      }

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, userMessage]);

      const token = await getCsrfToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["x-csrf-token"] = token;

      const response = await fetch(`/api/conversations/${convId}/messages`, {
        method: "POST",
        headers,
        body: JSON.stringify({ content }),
        credentials: "include",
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
        citations: finalCitations,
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

  const confirmDelete = (id: number) => {
    setPendingDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const executeDelete = () => {
    if (pendingDeleteId !== null) {
      deleteMutation.mutate(pendingDeleteId);
    }
    setDeleteDialogOpen(false);
    setPendingDeleteId(null);
  };

  const filteredActive = activeConversations.filter((c) =>
    !searchQuery || (c.title || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredArchived = archivedConversations.filter((c) =>
    !searchQuery || (c.title || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCategory = categoryConfig.find((c) => c.key === selectedCategory) || categoryConfig[0];

  return (
    <SidebarProvider defaultOpen={true} style={sidebarStyle}>
      <div className="flex h-[calc(100vh-4rem)] w-full -m-6" data-testid="copilot-container">
        <Sidebar collapsible="offcanvas" data-testid="sidebar-conversations">
          <SidebarHeader className="p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Button
                onClick={startNewChat}
                className="flex-1"
                size="sm"
                data-testid="button-new-chat"
              >
                <Plus className="h-4 w-4 mr-1" />
                New Chat
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid="button-sidebar-menu">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setShowArchived(!showArchived)} data-testid="menu-toggle-archived">
                    <Archive className="h-4 w-4 mr-2" />
                    {showArchived ? "Hide Archived" : "Show Archived"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setClearDialogOpen(true)}
                    className="text-destructive focus:text-destructive"
                    data-testid="menu-clear-active"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear Active Conversations
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-7 text-sm"
                data-testid="input-search-conversations"
              />
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Active</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {isLoadingActive ? (
                    <div className="space-y-2 p-2">
                      {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}
                    </div>
                  ) : filteredActive.length === 0 ? (
                    <div className="text-center py-8 px-4">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
                      <p className="text-xs text-muted-foreground">
                        {searchQuery ? "No matching conversations" : "No conversations yet"}
                      </p>
                    </div>
                  ) : (
                    filteredActive.map((conv) => (
                      <SidebarMenuItem key={conv.id}>
                        <SidebarMenuButton
                          isActive={activeConversationId === conv.id}
                          onClick={() => loadConversation(conv.id)}
                          className="group/item py-2"
                          data-testid={`conversation-item-${conv.id}`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            {editingTitle === conv.id ? (
                              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <Input
                                  value={editTitleValue}
                                  onChange={(e) => setEditTitleValue(e.target.value)}
                                  className="text-xs px-1"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      renameMutation.mutate({ id: conv.id, title: editTitleValue });
                                    } else if (e.key === "Escape") {
                                      setEditingTitle(null);
                                    }
                                  }}
                                  data-testid={`input-rename-${conv.id}`}
                                />
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="p-0 h-auto"
                                  onClick={() => renameMutation.mutate({ id: conv.id, title: editTitleValue })}
                                >
                                  <Check className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="p-0 h-auto"
                                  onClick={() => setEditingTitle(null)}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <>
                                <p className="truncate text-sm">{conv.title || "Untitled"}</p>
                                <p className="text-[10px] text-muted-foreground truncate">
                                  {formatDistanceToNow(new Date(conv.updatedAt), { addSuffix: true })}
                                </p>
                              </>
                            )}
                          </div>
                          {editingTitle !== conv.id && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="p-0 h-auto opacity-0 group-hover/item:opacity-100 transition-opacity"
                                  onClick={(e) => e.stopPropagation()}
                                  data-testid={`button-conv-menu-${conv.id}`}
                                >
                                  <MoreHorizontal className="h-3.5 w-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingTitle(conv.id);
                                    setEditTitleValue(conv.title || "");
                                  }}
                                  data-testid={`menu-rename-${conv.id}`}
                                >
                                  <Pencil className="h-3.5 w-3.5 mr-2" />
                                  Rename
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    archiveMutation.mutate(conv.id);
                                  }}
                                  data-testid={`menu-archive-${conv.id}`}
                                >
                                  <Archive className="h-3.5 w-3.5 mr-2" />
                                  Archive
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    confirmDelete(conv.id);
                                  }}
                                  className="text-destructive focus:text-destructive"
                                  data-testid={`menu-delete-${conv.id}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {showArchived && (
              <SidebarGroup>
                <SidebarGroupLabel>Archived</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {isLoadingArchived ? (
                      <div className="space-y-2 p-2">
                        {[1, 2].map((i) => <Skeleton key={i} className="h-10" />)}
                      </div>
                    ) : filteredArchived.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-3">No archived conversations</p>
                    ) : (
                      filteredArchived.map((conv) => (
                        <SidebarMenuItem key={conv.id}>
                          <SidebarMenuButton
                            onClick={() => loadConversation(conv.id)}
                            className="group/archived opacity-60"
                            data-testid={`archived-item-${conv.id}`}
                          >
                            <Archive className="h-3.5 w-3.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="truncate text-sm">{conv.title || "Untitled"}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {formatDistanceToNow(new Date(conv.updatedAt), { addSuffix: true })}
                              </p>
                            </div>
                            <div className="flex gap-0.5 opacity-0 group-hover/archived:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0 h-auto"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  restoreMutation.mutate(conv.id);
                                }}
                                data-testid={`button-restore-${conv.id}`}
                              >
                                <RotateCcw className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0 h-auto text-destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  confirmDelete(conv.id);
                                }}
                                data-testid={`button-delete-archived-${conv.id}`}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))
                    )}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col min-w-0" data-testid="chat-main">
          <div className="flex items-center gap-2 px-4 py-2 border-b">
            <SidebarTrigger data-testid="button-toggle-sidebar" />

            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Bot className="h-5 w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <h1 className="text-sm font-semibold truncate" data-testid="title-compliance-copilot">
                  {activeConversationId
                    ? (activeConversations.find((c) => c.id === activeConversationId)?.title ||
                       archivedConversations.find((c) => c.id === activeConversationId)?.title ||
                       "Chat")
                    : "Compliance Co-Pilot"}
                </h1>
                <p className="text-[10px] text-muted-foreground">AI-powered regulatory compliance assistant</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Badge variant="secondary" className="text-[10px]" data-testid="badge-conversation-count">
                {activeConversations.length} chats
              </Badge>
              {activeConversationId && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" data-testid="button-chat-actions">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => archiveMutation.mutate(activeConversationId)}
                      data-testid="menu-archive-current"
                    >
                      <Archive className="h-4 w-4 mr-2" />
                      Archive this chat
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => confirmDelete(activeConversationId)}
                      className="text-destructive focus:text-destructive"
                      data-testid="menu-delete-current"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete this chat
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            {chatMessages.length === 0 && !isStreaming ? (
              <div className="flex flex-col items-center justify-center h-full px-6">
                <div className="max-w-lg w-full text-center space-y-6">
                  <div className="space-y-2">
                    <div className="h-14 w-14 rounded-md bg-primary/10 flex items-center justify-center mx-auto">
                      <Sparkles className="h-7 w-7 text-primary" />
                    </div>
                    <h2 className="text-xl font-semibold" data-testid="text-welcome-title">
                      Compliance Co-Pilot
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Your AI-powered assistant for regulatory compliance. Ask questions, analyze gaps, draft policies, or prepare for audits.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {categoryConfig.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <button
                          key={cat.key}
                          onClick={() => {
                            setSelectedCategory(cat.key);
                            setMessageInput(cat.prompt);
                            inputRef.current?.focus();
                          }}
                          className={`flex items-start gap-3 p-3 rounded-md border text-left text-sm transition-colors hover-elevate ${
                            selectedCategory === cat.key ? "border-primary" : ""
                          }`}
                          data-testid={`category-${cat.key}`}
                        >
                          <Icon className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                          <div>
                            <p className="font-medium text-xs">{cat.label}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{cat.prompt}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <ScrollArea className="h-full">
                <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
                      data-testid={`message-${msg.id}`}
                    >
                      {msg.role === "assistant" && (
                        <div className="flex-shrink-0 mt-1">
                          <div className="h-7 w-7 rounded-md bg-primary/10 flex items-center justify-center">
                            <Bot className="h-4 w-4 text-primary" />
                          </div>
                        </div>
                      )}
                      <div
                        className={`rounded-md p-3 text-sm leading-relaxed ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground max-w-[75%]"
                            : "bg-muted max-w-[85%]"
                        }`}
                        data-testid={`message-content-${msg.role}`}
                      >
                        {msg.role === "assistant" ? (
                          <CitationRenderer message={msg.content} citations={msg.citations} />
                        ) : (
                          msg.content
                        )}
                      </div>
                      {msg.role === "user" && (
                        <div className="flex-shrink-0 mt-1">
                          <div className="h-7 w-7 rounded-md bg-secondary flex items-center justify-center">
                            <User className="h-4 w-4 text-secondary-foreground" />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {isStreaming && (
                    <div className="flex gap-3" data-testid="streaming-indicator">
                      <div className="flex-shrink-0 mt-1">
                        <div className="h-7 w-7 rounded-md bg-primary/10 flex items-center justify-center">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                      </div>
                      <div className="rounded-md p-3 max-w-[85%] text-sm leading-relaxed bg-muted">
                        {streamingContent ? (
                          <CitationRenderer message={streamingContent} />
                        ) : (
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Thinking...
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

          <div className="border-t p-3">
            <div className="max-w-3xl mx-auto">
              <div className="flex gap-2 items-end">
                <Textarea
                  ref={inputRef}
                  placeholder={activeCategory.prompt}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isStreaming}
                  className="min-h-[44px] max-h-[120px] resize-none text-sm"
                  rows={1}
                  data-testid="input-message"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!messageInput.trim() || isStreaming}
                  size="sm"
                  className="px-4"
                  style={{ height: "44px" }}
                  data-testid="button-send"
                >
                  {isStreaming ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground text-center mt-1.5">
                AI responses include regulatory citations linked to authoritative sources. Always verify critical compliance decisions with qualified counsel.
              </p>
            </div>
          </div>
        </div>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The conversation and all its messages will be permanently deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={executeDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-testid="button-confirm-delete"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear active conversations?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete all active conversations and their messages. Archived conversations will not be affected.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-clear">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  clearAllMutation.mutate();
                  setClearDialogOpen(false);
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-testid="button-confirm-clear"
              >
                Clear Active
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </SidebarProvider>
  );
}
