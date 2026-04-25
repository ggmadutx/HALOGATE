import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import ReactMarkdown from "react-markdown";
import {
  Plus,
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Send,
  ArrowLeft,
  AlertTriangle,
  Timer,
  Inbox,
  LifeBuoy,
  BookOpen,
  Lightbulb,
  MessageSquareHeart,
  Search,
  ChevronDown,
  ChevronUp,
  Star,
  ExternalLink,
  CheckCircle2,
  Bug,
  HelpCircle,
  CreditCard,
  Headphones,
  Rocket,
  Shield,
  Layers,
  Lock,
  Link2,
  ShieldCheck,
  Database,
  ClipboardCheck,
  GraduationCap,
  BarChart3,
  Plug,
  LayoutDashboard,
  UserCheck,
  FileText,
  FolderCheck,
  Building2,
  HandMetal,
  Siren,
  Settings,
} from "lucide-react";
import { format, formatDistanceToNow, differenceInHours } from "date-fns";
import type { SupportTicket, TicketComment, InsertSupportTicket } from "@shared/schema";
import { insertSupportTicketSchema } from "@shared/schema";
import { z } from "zod";
import {
  type TicketStatus,
  type TicketPriority,
  getTicketBadgeVariant,
  getTicketPriorityBadgeVariant,
  getTicketLabel,
  getTicketPriorityLabel,
} from "@shared/status-enums";

interface KnowledgeBaseArticle {
  id: string;
  title: string;
  category: string;
  content: string;
  isPublished: boolean;
  slug?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

interface HelpPanelData {
  id: string;
  pageKey: string;
  title: string;
  overview: string;
  whyItMatters: string;
  howToUse: string;
  bestPractices: string;
  relatedLinks: Array<{ title: string; url: string; type: string }> | null;
  videoUrl: string | null;
  isActive: boolean;
}

const categoryConfig: Record<string, { label: string }> = {
  technical_issue: { label: "Technical Issue" },
  feature_request: { label: "Feature Request" },
  compliance_question: { label: "Compliance Question" },
  billing_inquiry: { label: "Billing Inquiry" },
  account_access: { label: "Account Access" },
  data_request: { label: "Data Request" },
  integration_help: { label: "Integration Help" },
  training_support: { label: "Training Support" },
  security_concern: { label: "Security Concern" },
  general_inquiry: { label: "General Inquiry" },
};

const priorityConfig: Record<string, { label: string }> = {
  low: { label: "Low" },
  medium: { label: "Medium" },
  high: { label: "High" },
  urgent: { label: "Urgent" },
  critical: { label: "Critical" },
};

function getSlaIndicator(
  deadline: Date | null,
  breached: boolean | null,
): { color: string; label: string } {
  if (breached) {
    return { color: "text-red-600 dark:text-red-400", label: "SLA Breached" };
  }
  if (!deadline) {
    return { color: "text-muted-foreground", label: "No SLA" };
  }
  const hoursRemaining = differenceInHours(new Date(deadline), new Date());
  if (hoursRemaining < 0) {
    return { color: "text-red-600 dark:text-red-400", label: "SLA Breached" };
  }
  if (hoursRemaining < 8) {
    return { color: "text-red-600 dark:text-red-400", label: `${hoursRemaining}h remaining` };
  }
  if (hoursRemaining < 24) {
    return { color: "text-amber-600 dark:text-amber-400", label: `${hoursRemaining}h remaining` };
  }
  return { color: "text-green-600 dark:text-green-400", label: `${hoursRemaining}h remaining` };
}

const ticketFormSchema = insertSupportTicketSchema
  .pick({
    subject: true,
    description: true,
    category: true,
    priority: true,
  })
  .extend({
    subject: z.string().min(5, "Subject must be at least 5 characters"),
    description: z.string().min(20, "Please provide more details (at least 20 characters)"),
    category: z.enum([
      "technical_issue",
      "feature_request",
      "compliance_question",
      "billing_inquiry",
      "account_access",
      "data_request",
      "integration_help",
      "training_support",
      "security_concern",
      "general_inquiry",
    ]),
    priority: z.enum(["low", "medium", "high", "urgent", "critical"]).optional(),
  });

type TicketFormData = z.infer<typeof ticketFormSchema>;

interface TicketWithComments extends SupportTicket {
  comments?: TicketComment[];
}

const RATING_LABELS: Record<number, string> = {
  1: "Very Dissatisfied",
  2: "Dissatisfied",
  3: "Neutral",
  4: "Satisfied",
  5: "Very Satisfied",
};

function StarRating({ rating, onRate }: { rating: number; onRate: (r: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {" "}
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          data-testid={`star-${star}`}
          className="p-1 transition-transform hover:scale-110"
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onRate(star)}
        >
          {" "}
          <Star
            className={`h-7 w-7 transition-colors ${
              star <= (hover || rating)
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/40"
            }`}
          />{" "}
        </button>
      ))}
    </div>
  );
}

function MarkdownContent({ content, className }: { content: string; className?: string }) {
  return (
    <div className={`markdown-content text-sm ${className || ""}`}>
      {" "}
      <ReactMarkdown>{content}</ReactMarkdown>{" "}
    </div>
  );
}

function stripMarkdown(text: string): string {
  return text
    .replace(/#{1,6}\s/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[-*+]\s/g, "")
    .replace(/\n/g, " ")
    .trim();
}

const kbCategoryIcons: Record<string, any> = {
  "Getting Started": Rocket,
  "Compliance Frameworks": Shield,
  "Platform Features": Layers,
  "Privacy Operations": Lock,
  "Blockchain & Web3": Link2,
  Security: ShieldCheck,
  "Data Management": Database,
  Assessments: ClipboardCheck,
  "Incident Response": AlertTriangle,
  Training: GraduationCap,
  Reporting: BarChart3,
  Integrations: Plug,
  "AI Governance": ShieldCheck,
};

const helpPanelIcons: Record<string, any> = {
  dashboard: LayoutDashboard,
  dsar: UserCheck,
  policies: FileText,
  training: GraduationCap,
  data_inventory: Database,
  evidence: FolderCheck,
  blockchain: Link2,
  risk_assessment: AlertTriangle,
  vendor_management: Building2,
  consent: HandMetal,
  incident_response: Siren,
  reports: BarChart3,
  compliance_hub: Shield,
  audit_readiness: ClipboardCheck,
  settings: Settings,
  ai_trust_dashboard: ShieldCheck,
};

function KnowledgeBaseTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const {
    data: articles,
    isLoading,
    isError,
  } = useQuery<KnowledgeBaseArticle[]>({
    queryKey: ["/api/guidance/knowledge-base"],
  });

  const publishedArticles = articles?.filter((a) => a.isPublished) || [];

  const allCategories = [...new Set(publishedArticles.map((a) => a.category || "General"))].sort();

  const filteredArticles = publishedArticles.filter((a) => {
    const matchesSearch =
      !searchQuery.trim() ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || (a.category || "General") === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedByCategory = filteredArticles.reduce<Record<string, KnowledgeBaseArticle[]>>(
    (acc, article) => {
      const cat = article.category || "General";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(article);
      return acc;
    },
    {},
  );

  const sortedCategories = Object.keys(groupedByCategory).sort();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {" "}
        <Skeleton className="h-9 w-full" />{" "}
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      {allCategories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {" "}
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
            data-testid="kb-filter-all"
          >
            {" "}
            All
            <Badge variant="secondary" className="ml-1.5">
              {publishedArticles.length}
            </Badge>
          </Button>{" "}
          {allCategories.map((cat) => {
            const CatIcon = kbCategoryIcons[cat] || BookOpen;
            const count = publishedArticles.filter((a) => (a.category || "General") === cat).length;
            return (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                data-testid={`kb-filter-${cat}`}
              >
                {" "}
                <CatIcon className="h-3.5 w-3.5 mr-1.5" /> {cat}
                <Badge variant="secondary" className="ml-1.5">
                  {count}
                </Badge>
              </Button>
            );
          })}
        </div>
      )}
      <div className="relative">
        {" "}
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
        <Input
          placeholder="Search articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
          data-testid="input-kb-search"
        />{" "}
      </div>{" "}
      {sortedCategories.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {" "}
          <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" /> <p>No articles found</p>{" "}
          {searchQuery && <p className="text-sm mt-1">Try a different search term</p>}
        </div>
      ) : (
        sortedCategories.map((category) => {
          const CatIcon = kbCategoryIcons[category] || BookOpen;
          return (
            <div key={category} className="space-y-3">
              {" "}
              <div className="flex items-center gap-2" data-testid={`kb-category-${category}`}>
                {" "}
                <CatIcon className="h-4 w-4 text-primary" />{" "}
                <h3 className="text-sm font-semibold uppercase tracking-wider"> {category}</h3>{" "}
                <Badge variant="secondary" className="text-xs">
                  {groupedByCategory[category].length}
                </Badge>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                {groupedByCategory[category].map((article) => {
                  const isExpanded = expandedArticleId === article.id;
                  return (
                    <Card
                      key={article.id}
                      className="cursor-pointer"
                      onClick={() => setExpandedArticleId(isExpanded ? null : article.id)}
                      data-testid={`kb-article-${article.id}`}
                    >
                      {" "}
                      <CardHeader className="pb-2">
                        {" "}
                        <div className="flex items-start justify-between gap-2">
                          {" "}
                          <CardTitle className="text-sm">{article.title}</CardTitle>{" "}
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {" "}
                            <Badge variant="secondary" className="text-xs">
                              {" "}
                              {article.category}
                            </Badge>{" "}
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        {isExpanded ? (
                          <div
                            data-testid={`kb-article-content-${article.id}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {" "}
                            <MarkdownContent content={article.content} />{" "}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {" "}
                            {stripMarkdown(article.content).slice(0, 150)}
                            {article.content.length > 150 ? "..." : ""}
                          </p>
                        )}
                      </CardContent>{" "}
                    </Card>
                  );
                })}
              </div>{" "}
            </div>
          );
        })
      )}
    </div>
  );
}

function QuickHelpTab() {
  const [expandedPanel, setExpandedPanel] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data: allPanels,
    isLoading,
    isError,
  } = useQuery<HelpPanelData[]>({
    queryKey: ["/api/guidance/help"],
  });

  const panels = (allPanels || []).filter((panel) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      panel.title.toLowerCase().includes(q) ||
      panel.overview?.toLowerCase().includes(q) ||
      panel.pageKey.toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {" "}
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <div className="relative">
        {" "}
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
        <Input
          placeholder="Search help topics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-quick-help-search"
        />{" "}
      </div>{" "}
      {panels.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {" "}
          <Lightbulb className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
          <p>{searchQuery ? "No matching help topics found" : "No help panels available"}</p>{" "}
        </div>
      ) : null}
      <div className="space-y-2">
        {" "}
        {panels.map((panel) => {
          const isExpanded = expandedPanel === panel.pageKey;
          const PanelIcon = helpPanelIcons[panel.pageKey] || HelpCircle;
          return (
            <div
              key={panel.pageKey}
              className="rounded-md border overflow-visible"
              data-testid={`help-panel-${panel.pageKey}`}
            >
              {" "}
              <button
                type="button"
                className="w-full text-left p-4 flex items-center justify-between gap-3 hover-elevate"
                onClick={() => setExpandedPanel(isExpanded ? null : panel.pageKey)}
                data-testid={`help-panel-toggle-${panel.pageKey}`}
              >
                {" "}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {" "}
                  <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 flex-shrink-0">
                    {" "}
                    <PanelIcon className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <h3 className="text-sm font-semibold">{panel.title}</h3>{" "}
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {panel.overview}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                )}
              </button>{" "}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-4">
                  {" "}
                  <div className="border-t pt-4" />{" "}
                  {panel.whyItMatters && (
                    <div className="pl-4 space-y-1 border-l-2 border-amber-500/40">
                      {" "}
                      <h4 className="text-sm font-medium flex items-center gap-2">
                        {" "}
                        <Star className="w-4 h-4 text-amber-500" /> Why It Matters
                      </h4>{" "}
                      <div className="pl-6">
                        {" "}
                        <MarkdownContent
                          content={panel.whyItMatters}
                          className="text-muted-foreground"
                        />{" "}
                      </div>{" "}
                    </div>
                  )}
                  {panel.howToUse && (
                    <div className="pl-4 space-y-1 border-l-2 border-blue-500/40">
                      {" "}
                      <h4 className="text-sm font-medium flex items-center gap-2">
                        {" "}
                        <Lightbulb className="w-4 h-4 text-blue-500" /> How to Use
                      </h4>{" "}
                      <div className="pl-6">
                        {" "}
                        <MarkdownContent
                          content={panel.howToUse}
                          className="text-muted-foreground"
                        />{" "}
                      </div>{" "}
                    </div>
                  )}
                  {panel.bestPractices && (
                    <div className="pl-4 space-y-1 border-l-2 border-emerald-500/40">
                      {" "}
                      <h4 className="text-sm font-medium flex items-center gap-2">
                        {" "}
                        <BookOpen className="w-4 h-4 text-emerald-500" /> Best Practices
                      </h4>{" "}
                      <div className="pl-6">
                        {" "}
                        <MarkdownContent
                          content={panel.bestPractices}
                          className="text-muted-foreground"
                        />{" "}
                      </div>{" "}
                    </div>
                  )}
                  {panel.relatedLinks && panel.relatedLinks.length > 0 && (
                    <div className="space-y-2">
                      {" "}
                      <h4 className="text-sm font-medium pl-4">Related Links</h4>{" "}
                      <div className="space-y-1 pl-10">
                        {" "}
                        {panel.relatedLinks.map((link, i) => {
                          const isExternal = link.url.startsWith("http");
                          return (
                            <a
                              key={i}
                              href={link.url}
                              {...(isExternal
                                ? { target: "_blank", rel: "noopener noreferrer" }
                                : {})}
                              className="flex items-center gap-2 text-sm text-primary hover:underline"
                              data-testid={`help-link-${panel.pageKey}-${i}`}
                            >
                              {" "}
                              <ExternalLink className="w-3 h-3 flex-shrink-0" />{" "}
                              <span>{link.title}</span>{" "}
                            </a>
                          );
                        })}
                      </div>{" "}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>{" "}
    </div>
  );
}

function FeedbackTab() {
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("csat");
  const { toast } = useToast();

  const submitMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/feedback", {
        type,
        rating: rating || undefined,
        message: message || undefined,
        category: category || undefined,
        source: "help-center",
      });
    },
    onSuccess: () => {
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
      toast({ title: "Thank you!", description: "Your feedback submitted." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleReset = () => {
    setRating(0);
    setCategory("");
    setMessage("");
    setType("csat");
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="py-12 text-center" data-testid="feedback-success">
        {" "}
        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-4" />{" "}
        <h3 className="text-lg font-semibold mb-2">Thank You!</h3>{" "}
        <p className="text-sm text-muted-foreground mb-6">
          Your feedback helps us improve Halogate
        </p>{" "}
        <Button variant="outline" onClick={handleReset} data-testid="submit-another-btn">
          {" "}
          Submit Another
        </Button>{" "}
      </div>
    );
  }

  return (
    <Card>
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="flex items-center gap-2">
          {" "}
          <MessageSquareHeart className="h-5 w-5 text-primary" /> Share Your Feedback
        </CardTitle>{" "}
        <CardDescription>Help us improve Halogate</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div>
          {" "}
          <label className="text-sm font-medium mb-2 block">Feedback Type</label>{" "}
          <Select value={type} onValueChange={setType}>
            {" "}
            <SelectTrigger data-testid="feedback-type-select">
              {" "}
              <SelectValue />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="csat">Satisfaction Rating</SelectItem>{" "}
              <SelectItem value="feature_request">Feature Request</SelectItem>{" "}
              <SelectItem value="bug_report">Bug Report</SelectItem>{" "}
              <SelectItem value="general">General Feedback</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        {(type === "csat" || type === "general") && (
          <div>
            {" "}
            <label className="text-sm font-medium mb-2 block">
              How would you rate your experience?
            </label>{" "}
            <StarRating rating={rating} onRate={setRating} />{" "}
            {rating > 0 && (
              <p className="text-xs text-muted-foreground mt-1">{RATING_LABELS[rating]}</p>
            )}
          </div>
        )}
        <div>
          {" "}
          <label className="text-sm font-medium mb-2 block">Category</label>{" "}
          <Select value={category} onValueChange={setCategory}>
            {" "}
            <SelectTrigger data-testid="feedback-category-select">
              {" "}
              <SelectValue placeholder="Select a category" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="compliance">Compliance Features</SelectItem>{" "}
              <SelectItem value="usability">Usability & UX</SelectItem>{" "}
              <SelectItem value="performance">Performance</SelectItem>{" "}
              <SelectItem value="documentation">Documentation</SelectItem>{" "}
              <SelectItem value="support">Support Experience</SelectItem>{" "}
              <SelectItem value="blockchain">Blockchain Features</SelectItem>{" "}
              <SelectItem value="other">Other</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        <div>
          {" "}
          <label className="text-sm font-medium mb-2 block">
            {" "}
            {type === "feature_request"
              ? "Describe the feature you'd like"
              : type === "bug_report"
                ? "Describe the issue"
                : "Your message (optional)"}
          </label>{" "}
          <Textarea
            data-testid="feedback-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              type === "feature_request"
                ? "I'd love to see..."
                : type === "bug_report"
                  ? "When I try to..."
                  : "Tell us what you think..."
            }
            rows={4}
          />{" "}
        </div>{" "}
        <Button
          data-testid="submit-feedback-btn"
          className="w-full"
          onClick={() => submitMutation.mutate()}
          disabled={submitMutation.isPending || (!rating && !message)}
        >
          {" "}
          {submitMutation.isPending ? (
            "Submitting..."
          ) : (
            <>
              {" "}
              <Send className="h-4 w-4 mr-2" /> Submit Feedback
            </>
          )}
        </Button>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function SupportTicketsTab() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [ticketFilter, setTicketFilter] = useState<"all" | "open" | "resolved">("all");
  const { toast } = useToast();

  const {
    data: tickets,
    isLoading,
    isError: isErrorTickets,
  } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support/tickets"],
  });

  const {
    data: selectedTicket,
    isLoading: isLoadingTicket,
    isError: isErrorSelectedTicket,
  } = useQuery<TicketWithComments>({
    queryKey: ["/api/support/tickets", selectedTicketId],
    enabled: !!selectedTicketId,
  });

  const form = useForm<TicketFormData>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      subject: "",
      category: "general_inquiry",
      priority: "medium",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: TicketFormData) => {
      return apiRequest("POST", "/api/support/tickets", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets/stats"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Ticket Created",
        description: "Your support ticket submitted",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create support ticket.",
        variant: "destructive",
      });
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ ticketId, content }: { ticketId: string; content: string }) => {
      return apiRequest("POST", `/api/support/tickets/${ticketId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support/tickets", selectedTicketId] });
      setNewComment("");
      toast({
        title: "Reply Sent",
        description: "Your reply has been added to the ticket.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send reply.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TicketFormData) => {
    createMutation.mutate(data);
  };

  const handleAddComment = () => {
    if (!selectedTicketId || !newComment.trim()) return;
    addCommentMutation.mutate({ ticketId: selectedTicketId, content: newComment });
  };

  const allTickets = tickets || [];
  const filteredTickets = allTickets.filter((t) => {
    if (ticketFilter === "open") {
      return [
        "open",
        "in_progress",
        "waiting_customer",
        "waiting_vendor",
        "escalated",
        "reopened",
      ].includes(t.status || "");
    }
    if (ticketFilter === "resolved") {
      return ["resolved", "closed"].includes(t.status || "");
    }
    return true;
  });

  const openQuickTicket = (category: string) => {
    form.reset({ subject: "", category: category as any, priority: "medium" });
    setIsCreateDialogOpen(true);
  };

  if (selectedTicketId && selectedTicket) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedTicketId(null)}
            data-testid="button-back-to-list"
          >
            {" "}
            <ArrowLeft className="h-4 w-4" />{" "}
          </Button>{" "}
          <div className="flex-1">
            {" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              <h1 className="text-2xl font-semibold" data-testid="text-ticket-number">
                {" "}
                {selectedTicket.ticketNumber}
              </h1>{" "}
              <Badge
                variant={getTicketBadgeVariant((selectedTicket.status as TicketStatus) || "open")}
              >
                {" "}
                {getTicketLabel((selectedTicket.status as TicketStatus) || "open")}
              </Badge>{" "}
              <Badge
                variant={getTicketPriorityBadgeVariant(
                  (selectedTicket.priority as TicketPriority) || "medium",
                )}
              >
                {" "}
                {getTicketPriorityLabel((selectedTicket.priority as TicketPriority) || "medium")}
              </Badge>{" "}
            </div>{" "}
            <p className="text-muted-foreground mt-1">{selectedTicket.subject}</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid gap-6 lg:grid-cols-3">
          {" "}
          <div className="lg:col-span-2 space-y-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Description</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <p className="text-sm whitespace-pre-wrap" data-testid="text-ticket-description">
                  {" "}
                  {selectedTicket.description}
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-lg">
                  {" "}
                  <MessageSquare className="h-5 w-5" /> Conversation
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {isLoadingTicket ? (
                  <Skeleton className="h-24" />
                ) : selectedTicket.comments && selectedTicket.comments.length > 0 ? (
                  <ScrollArea className="h-[300px] pr-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      {selectedTicket.comments.map((comment) => (
                        <div
                          key={comment.id}
                          className={`p-4 rounded-md ${
                            comment.authorRole === "customer" || comment.authorRole === "reseller"
                              ? "bg-muted/50 ml-0 mr-8"
                              : "bg-primary/5 ml-8 mr-0"
                          }`}
                          data-testid={`comment-${comment.id}`}
                        >
                          {" "}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            {" "}
                            <span className="font-medium text-sm">
                              {comment.authorName || "Support Team"}
                            </span>{" "}
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              {comment.createdAt
                                ? formatDistanceToNow(new Date(comment.createdAt), {
                                    addSuffix: true,
                                  })
                                : "-"}
                            </span>{" "}
                          </div>{" "}
                          <p className="text-sm whitespace-pre-wrap">{comment.content}</p>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </ScrollArea>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No replies yet</p>
                )}
                {selectedTicket.status !== "closed" && selectedTicket.status !== "resolved" && (
                  <div className="flex gap-2 pt-4 border-t">
                    {" "}
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Type your reply..."
                      className="flex-1"
                      rows={3}
                      data-testid="textarea-new-comment"
                    />{" "}
                    <Button
                      onClick={handleAddComment}
                      disabled={!newComment.trim() || addCommentMutation.isPending}
                      size="icon"
                      className="self-end"
                      data-testid="button-send-comment"
                      aria-label="Send"
                    >
                      {" "}
                      <Send className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Ticket Details</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4 text-sm">
                {" "}
                <div className="flex justify-between gap-2">
                  {" "}
                  <span className="text-muted-foreground">Category</span>{" "}
                  <span className="font-medium" data-testid="text-ticket-category">
                    {" "}
                    {categoryConfig[selectedTicket.category]?.label || selectedTicket.category}
                  </span>{" "}
                </div>{" "}
                <div className="flex justify-between gap-2">
                  {" "}
                  <span className="text-muted-foreground">Created</span>{" "}
                  <span className="font-medium" data-testid="text-ticket-created">
                    {" "}
                    {selectedTicket.createdAt
                      ? format(new Date(selectedTicket.createdAt), "MMM d, yyyy h:mm a")
                      : "-"}
                  </span>{" "}
                </div>{" "}
                {selectedTicket.slaResponseDeadline && (
                  <div className="flex justify-between gap-2">
                    {" "}
                    <span className="text-muted-foreground">Response SLA</span>{" "}
                    <span
                      className={`font-medium ${getSlaIndicator(selectedTicket.slaResponseDeadline, selectedTicket.slaBreached).color}`}
                      data-testid="text-ticket-sla"
                    >
                      {" "}
                      {
                        getSlaIndicator(
                          selectedTicket.slaResponseDeadline,
                          selectedTicket.slaBreached,
                        ).label
                      }
                    </span>{" "}
                  </div>
                )}
                {selectedTicket.firstResponseAt && (
                  <div className="flex justify-between gap-2">
                    {" "}
                    <span className="text-muted-foreground">First Response</span>{" "}
                    <span className="font-medium">
                      {" "}
                      {format(new Date(selectedTicket.firstResponseAt), "MMM d, yyyy h:mm a")}
                    </span>{" "}
                  </div>
                )}
                {selectedTicket.resolvedAt && (
                  <div className="flex justify-between gap-2">
                    {" "}
                    <span className="text-muted-foreground">Resolved</span>{" "}
                    <span className="font-medium">
                      {" "}
                      {format(new Date(selectedTicket.resolvedAt), "MMM d, yyyy h:mm a")}
                    </span>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        {" "}
        <Card data-testid="support-welcome-card">
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <Headphones className="h-6 w-6 text-primary" />{" "}
                <div>
                  {" "}
                  <CardTitle>Contact Halogate Support</CardTitle>{" "}
                  <CardDescription className="mt-1">
                    Get help from our compliance experts
                  </CardDescription>{" "}
                </div>{" "}
              </div>{" "}
              <DialogTrigger asChild>
                <Button data-testid="button-create-ticket">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> New Ticket
                </Button>
              </DialogTrigger>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid gap-3 sm:grid-cols-3">
              {" "}
              <Card data-testid="quick-action-bug">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <Bug className="h-5 w-5 text-red-500 mb-2" />{" "}
                  <h4 className="font-medium text-sm">Report a Bug</h4>{" "}
                  <p className="text-xs text-muted-foreground mt-1 mb-3">
                    {" "}
                    Platform issues, errors, or unexpected behavior
                  </p>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openQuickTicket("technical_issue")}
                    data-testid="button-quick-action-bug"
                  >
                    {" "}
                    Report Bug
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="quick-action-compliance">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <HelpCircle className="h-5 w-5 text-blue-500 mb-2" />{" "}
                  <h4 className="font-medium text-sm">Compliance Question</h4>{" "}
                  <p className="text-xs text-muted-foreground mt-1 mb-3">
                    {" "}
                    Regulatory, privacy, or compliance inquiries
                  </p>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openQuickTicket("compliance_question")}
                    data-testid="button-quick-action-compliance"
                  >
                    {" "}
                    Ask Question
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="quick-action-billing">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <CreditCard className="h-5 w-5 text-emerald-500 mb-2" />{" "}
                  <h4 className="font-medium text-sm">Account & Billing</h4>{" "}
                  <p className="text-xs text-muted-foreground mt-1 mb-3">
                    {" "}
                    Subscription, invoices, or account questions
                  </p>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openQuickTicket("billing_inquiry")}
                    data-testid="button-quick-action-billing"
                  >
                    {" "}
                    Get Help
                  </Button>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create Support Ticket</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Describe your issue and we'll get back to you as soon as possible
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {" "}
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Subject</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Brief summary of your issue"
                        {...field}
                        data-testid="input-ticket-subject"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="grid gap-4 grid-cols-2">
                {" "}
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Category</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-ticket-category">
                            {" "}
                            <SelectValue placeholder="Select category" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {Object.entries(categoryConfig).map(([key, { label }]) => (
                            <SelectItem key={key} value={key}>
                              {" "}
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Priority</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value || "medium"}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-ticket-priority">
                            {" "}
                            <SelectValue placeholder="Select priority" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {Object.entries(priorityConfig).map(([key, { label }]) => (
                            <SelectItem key={key} value={key}>
                              {" "}
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Please provide as much detail as possible"
                        rows={6}
                        {...field}
                        data-testid="textarea-ticket-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                  data-testid="button-cancel-ticket"
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-ticket"
                >
                  {" "}
                  {createMutation.isPending ? "Submitting..." : "Submit Ticket"}
                </Button>{" "}
              </div>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Ticket className="h-5 w-5" /> Your Tickets
            </CardTitle>{" "}
            <div className="flex gap-1">
              {" "}
              <Button
                variant={ticketFilter === "all" ? "default" : "ghost"}
                size="sm"
                onClick={() => setTicketFilter("all")}
                data-testid="filter-all-tickets"
              >
                {" "}
                All
              </Button>{" "}
              <Button
                variant={ticketFilter === "open" ? "default" : "ghost"}
                size="sm"
                onClick={() => setTicketFilter("open")}
                data-testid="filter-open-tickets"
              >
                {" "}
                Open
              </Button>{" "}
              <Button
                variant={ticketFilter === "resolved" ? "default" : "ghost"}
                size="sm"
                onClick={() => setTicketFilter("resolved")}
                data-testid="filter-resolved-tickets"
              >
                {" "}
                Resolved
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          <CardDescription>Track your support requests</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-4">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : filteredTickets.length > 0 ? (
            <div className="space-y-3">
              {" "}
              {filteredTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 rounded-md border hover-elevate cursor-pointer"
                  onClick={() => setSelectedTicketId(ticket.id)}
                  data-testid={`ticket-${ticket.id}`}
                >
                  {" "}
                  <div className="flex items-start justify-between gap-4">
                    {" "}
                    <div className="flex-1 min-w-0 space-y-1">
                      {" "}
                      <div className="flex items-center gap-2 flex-wrap">
                        {" "}
                        <span className="font-mono text-xs text-muted-foreground">
                          {" "}
                          {ticket.ticketNumber}
                        </span>{" "}
                        <Badge
                          variant={getTicketBadgeVariant((ticket.status as TicketStatus) || "open")}
                        >
                          {" "}
                          {getTicketLabel((ticket.status as TicketStatus) || "open")}
                        </Badge>{" "}
                        <Badge
                          variant={getTicketPriorityBadgeVariant(
                            (ticket.priority as TicketPriority) || "medium",
                          )}
                        >
                          {" "}
                          {getTicketPriorityLabel((ticket.priority as TicketPriority) || "medium")}
                        </Badge>{" "}
                      </div>{" "}
                      <h4 className="font-medium truncate">{ticket.subject}</h4>{" "}
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {" "}
                        {ticket.description}
                      </p>{" "}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {" "}
                        <span>
                          {" "}
                          {ticket.createdAt
                            ? formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })
                            : "-"}
                        </span>{" "}
                        <span>
                          {categoryConfig[ticket.category]?.label || ticket.category}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <Inbox className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
              <p className="font-medium">No support tickets yet</p>{" "}
              <p className="text-sm mt-1">
                {" "}
                When you submit a request, you'll be able to track it here.
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export default function SupportTickets() {
  return (
    <div className="space-y-6">
      {" "}
      <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-primary/5 via-background to-primary/10 p-6">
        {" "}
        <div className="relative z-10">
          {" "}
          <div className="flex items-center gap-3 mb-2">
            {" "}
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
              {" "}
              <LifeBuoy className="h-5 w-5 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold tracking-tight">Help Center</h1>{" "}
              <p className="text-sm text-muted-foreground">
                Everything you need to master privacy compliance
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs defaultValue="knowledge-base" data-testid="help-center-tabs">
        {" "}
        <TabsList className="w-full justify-start" data-testid="help-center-tab-list">
          {" "}
          <TabsTrigger value="knowledge-base" data-testid="tab-knowledge-base">
            {" "}
            <BookOpen className="h-4 w-4 mr-2" /> Knowledge Base
          </TabsTrigger>{" "}
          <TabsTrigger value="quick-help" data-testid="tab-quick-help">
            {" "}
            <Lightbulb className="h-4 w-4 mr-2" /> Quick Help
          </TabsTrigger>{" "}
          <TabsTrigger value="feedback" data-testid="tab-feedback">
            {" "}
            <MessageSquareHeart className="h-4 w-4 mr-2" /> Feedback
          </TabsTrigger>{" "}
          <TabsTrigger value="support-tickets" data-testid="tab-support-tickets">
            {" "}
            <Ticket className="h-4 w-4 mr-2" /> Support Tickets
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="knowledge-base" className="mt-6">
          {" "}
          <KnowledgeBaseTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="quick-help" className="mt-6">
          {" "}
          <QuickHelpTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="feedback" className="mt-6">
          {" "}
          <FeedbackTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="support-tickets" className="mt-6">
          {" "}
          <SupportTicketsTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
