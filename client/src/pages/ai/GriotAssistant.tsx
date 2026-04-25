import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarInset,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  FileText,
  Scale,
  Link2,
  Send,
  Plus,
  Trash2,
  User,
  MessageSquare,
  Search,
  Lightbulb,
  ArrowRight,
  MoreHorizontal,
  Pencil,
  Archive,
  ArchiveRestore,
} from "lucide-react";
import { Link } from "wouter";
import type { AiConversation, AiMessage } from "@shared/schema";
import { PolicyGapAnalysis, type PolicyGap } from "@/components/ai/PolicyGapAnalysis";
import { ContextualSuggestions } from "@/components/ai/ContextualSuggestions";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { GriotIcon } from "@/components/icons/GriotIcon";

const COMPLIANCE_DOMAINS = [
  {
    icon: GriotIcon,
    title: "Privacy Regulations",
    description: "GDPR, CCPA, LGPD, and global privacy frameworks",
    prompt: "What are the key GDPR requirements that apply to blockchain-based data processing?",
  },
  {
    icon: FileText,
    title: "Blockchain Compliance",
    description: "MiCA, DORA, and digital asset regulations",
    prompt: "Explain the MiCA obligations for digital asset service providers",
  },
  {
    icon: Scale,
    title: "Risk Assessment",
    description: "Privacy impact and compliance risk analysis",
    prompt: "Help me conduct a privacy impact assessment for a DeFi protocol",
  },
  {
    icon: Link2,
    title: "Policy Drafting",
    description: "Create compliant policies and procedures",
    prompt: "Draft a data retention policy that addresses blockchain immutability requirements",
  },
];

export default function GriotAssistant() {
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [activeTab, setActiveTab] = useState<string>("chat");
  const [sidebarTab, setSidebarTab] = useState<"active" | "archived">("active");
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<{ id: number; title: string } | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    data: conversations = [],
    isLoading: isLoadingConversations,
    isError: isErrorConversations,
  } = useQuery<AiConversation[]>({
    queryKey: ["/api/ai-assistant/conversations", { status: sidebarTab }],
    queryFn: async () => {
      const res = await fetch(`/api/ai-assistant/conversations?status=${sidebarTab}`, {
        credentials: "include",
      });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
    },
  });

  const {
    data: messages = [],
    isLoading: isLoadingMessages,
    isError: isErrorMessages,
  } = useQuery<AiMessage[]>({
    queryKey: ["/api/ai-assistant/conversations", selectedConversationId, "messages"],
    queryFn: async () => {
      const res = await fetch(
        `/api/ai-assistant/conversations/${selectedConversationId}/messages`,
        { credentials: "include" },
      );
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!selectedConversationId,
  });

  const createConversationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai-assistant/conversations", {
        title: "New Conversation",
      });
      return response.json();
    },
    onSuccess: (newConversation: AiConversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
      setSelectedConversationId(newConversation.id);
    },
  });

  const deleteConversationMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/ai-assistant/conversations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
      setSelectedConversationId(null);
    },
  });

  const renameConversationMutation = useMutation({
    mutationFn: async ({ id, title }: { id: number; title: string }) => {
      await apiRequest("PATCH", `/api/ai-assistant/conversations/${id}`, { title });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
      setRenameDialogOpen(false);
      setRenameTarget(null);
    },
  });

  const archiveConversationMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/ai-assistant/conversations/${id}/archive`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
      setSelectedConversationId(null);
    },
  });

  const restoreConversationMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/ai-assistant/conversations/${id}/restore`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
    },
  });

  const clearActiveConversationsMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/ai-assistant/conversations");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
      setSelectedConversationId(null);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({
      message,
      conversationId,
    }: {
      message: string;
      conversationId: number | null;
    }) => {
      const response = await apiRequest("POST", "/api/ai-assistant/chat", {
        message,
        conversationId,
      });
      return response.json();
    },
    onSuccess: (data: { conversationId: number; message: AiMessage }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/ai-assistant/conversations", data.conversationId, "messages"],
      });
      if (!selectedConversationId) {
        setSelectedConversationId(data.conversationId);
      }
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (text?: string) => {
    const msg = text || messageInput;
    if (!msg.trim() || sendMessageMutation.isPending) return;
    sendMessageMutation.mutate({
      message: msg,
      conversationId: selectedConversationId,
    });
    setMessageInput("");
  };

  const handleDomainClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleGapSelect = (gap: PolicyGap) => {
    const framework = gap.framework || gap.regulation || "regulatory";
    const prompt = `Help me create a ${gap.requiredPolicy} for ${framework} compliance. The policy should address ${gap.category} requirements and include: ${gap.remediation}`;
    setMessageInput(prompt);
    setActiveTab("chat");
  };

  const openRenameDialog = (conversation: AiConversation) => {
    setRenameTarget({ id: conversation.id, title: conversation.title || "" });
    setRenameValue(conversation.title || "");
    setRenameDialogOpen(true);
  };

  const handleRenameSubmit = () => {
    if (renameTarget && renameValue.trim()) {
      renameConversationMutation.mutate({ id: renameTarget.id, title: renameValue.trim() });
    }
  };

  const formatDate = (dateString: string | Date | null) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const sidebarStyle: Record<string, string> = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "3rem",
  };

  const showWelcome = !selectedConversationId || messages.length === 0;

  return (
    <div className="h-[calc(100vh-6rem)]" data-testid="page-griot-assistant">
      {" "}
      <SidebarProvider style={sidebarStyle as any}>
        {" "}
        <div className="flex h-full w-full">
          {" "}
          <Sidebar>
            {" "}
            <SidebarHeader>
              {" "}
              <div className="flex items-center gap-2 px-1">
                {" "}
                <div className="flex items-center justify-center rounded-md bg-primary/10 p-1.5">
                  {" "}
                  <GriotIcon className="text-primary" />{" "}
                </div>{" "}
                <div className="flex-1 min-w-0">
                  {" "}
                  <p className="text-sm font-semibold truncate" data-testid="text-sidebar-title">
                    Griot
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => {
                  setSidebarTab("active");
                  createConversationMutation.mutate();
                }}
                disabled={createConversationMutation.isPending}
                data-testid="button-new-conversation"
              >
                {" "}
                <Plus /> New Chat
              </Button>{" "}
            </SidebarHeader>{" "}
            <SidebarSeparator />{" "}
            <SidebarContent>
              {" "}
              <SidebarGroup>
                {" "}
                <div className="flex items-center gap-1 px-2">
                  {" "}
                  <Button
                    variant={sidebarTab === "active" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSidebarTab("active")}
                    data-testid="button-sidebar-active"
                  >
                    {" "}
                    Active
                  </Button>{" "}
                  <Button
                    variant={sidebarTab === "archived" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSidebarTab("archived")}
                    data-testid="button-sidebar-archived"
                  >
                    {" "}
                    Archived
                  </Button>{" "}
                </div>{" "}
                <SidebarGroupLabel data-testid="text-sidebar-group-label">
                  {" "}
                  {sidebarTab === "active" ? "Active Conversations" : "Archived Conversations"}
                </SidebarGroupLabel>{" "}
                <SidebarGroupContent>
                  {" "}
                  <SidebarMenu>
                    {" "}
                    {isLoadingConversations ? (
                      <>
                        {" "}
                        <SidebarMenuItem>
                          <Skeleton className="h-8 w-full" />
                        </SidebarMenuItem>{" "}
                        <SidebarMenuItem>
                          <Skeleton className="h-8 w-full" />
                        </SidebarMenuItem>{" "}
                        <SidebarMenuItem>
                          <Skeleton className="h-8 w-full" />
                        </SidebarMenuItem>{" "}
                      </>
                    ) : conversations.length === 0 ? (
                      <div className="px-4 py-6 text-center text-muted-foreground text-sm">
                        {" "}
                        <MessageSquare className="mx-auto mb-2 opacity-50" />{" "}
                        <p data-testid="text-no-conversations">
                          {" "}
                          {sidebarTab === "active"
                            ? "No conversations yet"
                            : "No archived conversations"}
                        </p>{" "}
                      </div>
                    ) : (
                      conversations.map((conversation) => (
                        <SidebarMenuItem key={conversation.id}>
                          {" "}
                          <SidebarMenuButton
                            isActive={selectedConversationId === conversation.id}
                            onClick={() => setSelectedConversationId(conversation.id)}
                            tooltip={conversation.title || "New Conversation"}
                            data-testid={`conversation-item-${conversation.id}`}
                          >
                            {" "}
                            <MessageSquare />{" "}
                            <span>{conversation.title || "New Conversation"}</span>{" "}
                          </SidebarMenuButton>{" "}
                          <DropdownMenu>
                            {" "}
                            <DropdownMenuTrigger asChild>
                              <SidebarMenuAction
                                showOnHover
                                data-testid={`button-conversation-menu-${conversation.id}`}
                              >
                                {" "}
                                <MoreHorizontal />{" "}
                              </SidebarMenuAction>
                            </DropdownMenuTrigger>{" "}
                            <DropdownMenuContent side="right" align="start">
                              {" "}
                              <DropdownMenuItem
                                onClick={() => openRenameDialog(conversation)}
                                data-testid={`menu-rename-${conversation.id}`}
                              >
                                {" "}
                                <Pencil className="mr-2" /> Rename
                              </DropdownMenuItem>{" "}
                              {sidebarTab === "active" ? (
                                <DropdownMenuItem
                                  onClick={() =>
                                    archiveConversationMutation.mutate(conversation.id)
                                  }
                                  data-testid={`menu-archive-${conversation.id}`}
                                >
                                  {" "}
                                  <Archive className="mr-2" /> Archive
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() =>
                                    restoreConversationMutation.mutate(conversation.id)
                                  }
                                  data-testid={`menu-restore-${conversation.id}`}
                                >
                                  {" "}
                                  <ArchiveRestore className="mr-2" /> Restore
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => deleteConversationMutation.mutate(conversation.id)}
                                className="text-destructive"
                                data-testid={`menu-delete-${conversation.id}`}
                              >
                                {" "}
                                <Trash2 className="mr-2" /> Delete
                              </DropdownMenuItem>{" "}
                            </DropdownMenuContent>{" "}
                          </DropdownMenu>{" "}
                        </SidebarMenuItem>
                      ))
                    )}
                  </SidebarMenu>{" "}
                </SidebarGroupContent>{" "}
              </SidebarGroup>{" "}
            </SidebarContent>{" "}
            <SidebarSeparator />{" "}
            <SidebarFooter>
              {" "}
              <div className="flex items-center justify-between gap-2 px-1">
                {" "}
                <span
                  className="text-xs text-muted-foreground"
                  data-testid="text-conversation-count"
                >
                  {" "}
                  {conversations.length} {sidebarTab === "active" ? "active" : "archived"}
                </span>{" "}
                {sidebarTab === "active" && conversations.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearActiveConversationsMutation.mutate()}
                    disabled={clearActiveConversationsMutation.isPending}
                    data-testid="button-clear-active"
                  >
                    {" "}
                    <Trash2 /> Clear
                  </Button>
                )}
              </div>{" "}
            </SidebarFooter>{" "}
          </Sidebar>{" "}
          <SidebarInset>
            {" "}
            <div className="flex flex-col h-full">
              {" "}
              <div className="border-b px-4 py-2 flex items-center gap-4">
                {" "}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
                  {" "}
                  <TabsList className="w-fit">
                    {" "}
                    <TabsTrigger value="chat" className="gap-2" data-testid="tab-chat">
                      {" "}
                      <MessageSquare /> Chat
                    </TabsTrigger>{" "}
                    <TabsTrigger
                      value="gap-analysis"
                      className="gap-2"
                      data-testid="tab-gap-analysis"
                    >
                      {" "}
                      <Search /> Gap Analysis
                    </TabsTrigger>{" "}
                    <TabsTrigger
                      value="suggestions"
                      className="gap-2"
                      data-testid="tab-suggestions"
                    >
                      {" "}
                      <Lightbulb /> Suggestions
                    </TabsTrigger>{" "}
                  </TabsList>{" "}
                </Tabs>{" "}
              </div>{" "}
              <div className="flex-1 flex flex-col min-h-0">
                {" "}
                {activeTab === "chat" && (
                  <div className="flex-1 flex flex-col min-h-0">
                    {" "}
                    <ScrollArea className="flex-1">
                      {" "}
                      {isLoadingMessages && selectedConversationId ? (
                        <div className="p-6 space-y-4">
                          {" "}
                          <Skeleton className="h-16 w-3/4" />{" "}
                          <Skeleton className="h-16 w-2/3 ml-auto" />{" "}
                          <Skeleton className="h-16 w-3/4" />{" "}
                        </div>
                      ) : showWelcome ? (
                        <div
                          className="flex flex-col items-center justify-center px-6 py-12"
                          data-testid="welcome-screen"
                        >
                          {" "}
                          <div
                            className="rounded-2xl mb-6 border border-primary/20 bg-primary/5 flex items-center justify-center animate-in zoom-in duration-1000"
                            style={{ width: 100, height: 100 }}
                          >
                            <GriotIcon
                              className="w-12 h-12 text-primary"
                              data-testid="icon-welcome-griot"
                            />
                          </div>{" "}
                          <h1 className="text-2xl font-bold mb-2" data-testid="text-welcome-title">
                            {" "}
                            Griot
                          </h1>{" "}
                          <p
                            className="text-muted-foreground text-center max-w-md mb-8"
                            data-testid="text-welcome-subtitle"
                          >
                            Your AI compliance guide for privacy and regulatory intelligence
                          </p>{" "}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl w-full mb-8">
                            {" "}
                            {COMPLIANCE_DOMAINS.map((domain, index) => (
                              <div
                                key={index}
                                className="relative overflow-visible rounded-md border pl-4 pr-4 py-4 cursor-pointer hover-elevate flex gap-3"
                                onClick={() => handleDomainClick(domain.prompt)}
                                data-testid={`card-domain-${index}`}
                              >
                                {" "}
                                <div
                                  className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-primary"
                                  aria-hidden="true"
                                />{" "}
                                <div className="shrink-0 mt-0.5">
                                  {" "}
                                  <domain.icon className="text-primary" />{" "}
                                </div>{" "}
                                <div className="min-w-0">
                                  {" "}
                                  <p
                                    className="text-sm font-semibold mb-1"
                                    data-testid={`text-domain-title-${index}`}
                                  >
                                    {" "}
                                    {domain.title}
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground">
                                    {" "}
                                    {domain.description}
                                  </p>{" "}
                                </div>{" "}
                                <ArrowRight className="text-muted-foreground shrink-0 mt-0.5 ml-auto" />{" "}
                              </div>
                            ))}
                          </div>{" "}
                          <div
                            className="flex items-center gap-1.5 text-xs text-muted-foreground"
                            data-testid="text-powered-by"
                          >
                            {" "}
                            <GriotIcon className="w-3 h-3" /> Powered by Griot AI
                          </div>{" "}
                        </div>
                      ) : (
                        <div className="p-6 space-y-4">
                          {" "}
                          {messages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex gap-3 ${
                                message.role === "user" ? "justify-end" : "justify-start"
                              }`}
                              data-testid={`message-${message.id}`}
                            >
                              {" "}
                              {message.role === "assistant" && (
                                <div className="h-8 w-8 rounded-lg border border-primary/20 bg-primary/5 flex items-center justify-center shrink-0">
                                  <GriotIcon className="h-4 w-4 text-primary" />
                                </div>
                              )}
                              <div
                                className={`max-w-[70%] rounded-md p-3 ${
                                  message.role === "user"
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                }`}
                              >
                                {" "}
                                {message.role === "assistant" ? (
                                  <MarkdownRenderer content={message.content || ""} />
                                ) : (
                                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                )}
                                <p
                                  className="text-xs opacity-60 mt-1"
                                  data-testid={`text-message-time-${message.id}`}
                                >
                                  {" "}
                                  {formatDate(message.createdAt)}
                                </p>{" "}
                              </div>{" "}
                              {message.role === "user" && (
                                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                                  {" "}
                                  <User className="h-4 w-4 text-primary-foreground" />{" "}
                                </div>
                              )}
                            </div>
                          ))}
                          {sendMessageMutation.isPending && (
                            <div
                              className="flex gap-3 justify-start"
                              data-testid="typing-indicator"
                            >
                              {" "}
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                {" "}
                                <GriotIcon className="h-4 w-4 text-primary animate-pulse" />{" "}
                              </div>{" "}
                              <div className="max-w-[70%] rounded-md p-3 bg-muted">
                                {" "}
                                <div className="flex gap-1">
                                  {" "}
                                  <span
                                    className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                                    style={{ animationDelay: "0ms" }}
                                  />{" "}
                                  <span
                                    className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                                    style={{ animationDelay: "150ms" }}
                                  />{" "}
                                  <span
                                    className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"
                                    style={{ animationDelay: "300ms" }}
                                  />{" "}
                                </div>{" "}
                              </div>{" "}
                            </div>
                          )}
                          <div ref={messagesEndRef} />{" "}
                        </div>
                      )}
                    </ScrollArea>{" "}
                    <div className="border-t px-4 py-3">
                      {" "}
                      <p
                        className="text-xs text-muted-foreground mb-2"
                        data-testid="text-ai-disclaimer"
                      >
                        Responses are AI-generated
                      </p>{" "}
                      <div className="flex gap-2">
                        {" "}
                        <Textarea
                          placeholder="Ask about GDPR, MiCA, blockchain privacy, smart"
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyDown={handleKeyDown}
                          className="min-h-[60px] resize-none"
                          disabled={sendMessageMutation.isPending}
                          data-testid="input-message"
                        />{" "}
                        <Button
                          onClick={() => handleSendMessage()}
                          disabled={!messageInput.trim() || sendMessageMutation.isPending}
                          data-testid="button-send-message"
                        >
                          {" "}
                          <Send />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                )}
                {activeTab === "gap-analysis" && (
                  <div className="flex-1 p-4 min-h-0">
                    {" "}
                    <PolicyGapAnalysis className="h-full" onGapSelect={handleGapSelect} />{" "}
                  </div>
                )}
                {activeTab === "suggestions" && (
                  <div className="flex-1 p-4 min-h-0">
                    {" "}
                    <ContextualSuggestions className="h-full" />{" "}
                  </div>
                )}
              </div>{" "}
            </div>{" "}
          </SidebarInset>{" "}
        </div>{" "}
      </SidebarProvider>{" "}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle data-testid="text-rename-dialog-title">
              Rename Conversation
            </DialogTitle>{" "}
          </DialogHeader>{" "}
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            placeholder="Enter new title..."
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRenameSubmit();
            }}
            data-testid="input-rename"
          />{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setRenameDialogOpen(false)}
              data-testid="button-rename-cancel"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleRenameSubmit}
              disabled={!renameValue.trim() || renameConversationMutation.isPending}
              data-testid="button-rename-submit"
            >
              {" "}
              Rename
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
