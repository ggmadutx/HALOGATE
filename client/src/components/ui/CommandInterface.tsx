import { useEffect, useState, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Loader2, Clock, ArrowRight, MessageSquare, Sparkles } from "lucide-react";
import {
  LayoutDashboard,
  FileText,
  GraduationCap,
  Shield,
  ClipboardCheck,
  Plus,
  Play,
  FileBarChart,
  HelpCircle,
  Search,
  ListTodo,
  Database,
  AlertCircle,
  Building2,
  Users,
  Settings,
  Target,
  BookOpen,
  Compass,
} from "lucide-react";

type CommandCategory = "navigation" | "action" | "data" | "help";

interface CommandSuggestion {
  id: string;
  title: string;
  description: string;
  category: CommandCategory;
  icon: typeof LayoutDashboard;
  action: () => void;
  keywords: string[];
}

interface RecentCommand {
  id: string;
  query: string;
  timestamp: number;
}

interface UserPreferences {
  id: number;
  userId: string;
  theme: string | null;
  completedTours: string[];
  recentCommands: RecentCommand[];
  createdAt: string;
  updatedAt: string;
}

interface AIResponse {
  type: "navigate" | "action" | "info" | "help";
  message: string;
  url?: string;
  data?: Record<string, unknown>;
}

const MAX_RECENT_COMMANDS = 5;
const RECENT_COMMANDS_KEY = "command-interface-recent";

function getRecentCommandsFromStorage(): RecentCommand[] {
  try {
    const stored = localStorage.getItem(RECENT_COMMANDS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveRecentCommandToStorage(query: string, existingCommands: RecentCommand[]): RecentCommand[] {
  const newCommand: RecentCommand = {
    id: crypto.randomUUID(),
    query,
    timestamp: Date.now(),
  };
  const filtered = existingCommands.filter((c) => c.query.toLowerCase() !== query.toLowerCase());
  const updated = [newCommand, ...filtered].slice(0, MAX_RECENT_COMMANDS);
  try {
    localStorage.setItem(RECENT_COMMANDS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore localStorage errors
  }
  return updated;
}

function syncStorageWithDatabase(commands: RecentCommand[]): void {
  try {
    localStorage.setItem(RECENT_COMMANDS_KEY, JSON.stringify(commands));
  } catch {
    // Ignore localStorage errors
  }
}

function parseNaturalLanguage(query: string): AIResponse | null {
  const lowerQuery = query.toLowerCase().trim();

  const navigationPatterns: Array<{ patterns: RegExp[]; url: string; message: string }> = [
    {
      patterns: [/go to dashboard/i, /open dashboard/i, /show dashboard/i, /dashboard/i],
      url: "/dashboard",
      message: "Opening Dashboard...",
    },
    {
      patterns: [/go to policies/i, /open policies/i, /show policies/i, /policies/i],
      url: "/policies",
      message: "Opening Policies...",
    },
    {
      patterns: [/go to training/i, /open training/i, /show training/i, /training center/i],
      url: "/training",
      message: "Opening Training Center...",
    },
    {
      patterns: [/go to data inventory/i, /open data inventory/i, /show data inventory/i, /data inventory/i],
      url: "/data-inventory",
      message: "Opening Data Inventory...",
    },
    {
      patterns: [/go to dsars?/i, /open dsars?/i, /show dsars?/i, /dsar management/i],
      url: "/dsars",
      message: "Opening DSAR Management...",
    },
    {
      patterns: [/go to incidents/i, /open incidents/i, /show incidents/i, /incident management/i],
      url: "/incident-hub",
      message: "Opening Incident Management...",
    },
    {
      patterns: [/go to reports/i, /open reports/i, /show reports/i, /reporting/i],
      url: "/reports",
      message: "Opening Reports...",
    },
    {
      patterns: [/go to settings/i, /open settings/i, /show settings/i, /settings/i],
      url: "/settings",
      message: "Opening Settings...",
    },
    {
      patterns: [/go to vendors?/i, /open vendors?/i, /show vendors?/i, /vendor management/i],
      url: "/vendor-management",
      message: "Opening Vendor Management...",
    },
    {
      patterns: [/go to audit/i, /open audit/i, /show audit log/i, /audit log/i],
      url: "/audit-log",
      message: "Opening Audit Log...",
    },
    {
      patterns: [/go to consent/i, /open consent/i, /consent management/i],
      url: "/consent-hub?tab=records",
      message: "Opening Consent Management...",
    },
    {
      patterns: [/go to evidence/i, /evidence library/i, /open evidence/i],
      url: "/evidence-library",
      message: "Opening Evidence Library...",
    },
  ];

  for (const nav of navigationPatterns) {
    if (nav.patterns.some((p) => p.test(lowerQuery))) {
      return { type: "navigate", message: nav.message, url: nav.url };
    }
  }

  const actionPatterns: Array<{ patterns: RegExp[]; url: string; message: string }> = [
    {
      patterns: [/create ?(new)? ?policy/i, /new policy/i, /add policy/i],
      url: "/policies",
      message: "Opening Policies to create new policy...",
    },
    {
      patterns: [/start ?(a)? ?assessment/i, /run assessment/i, /begin assessment/i],
      url: "/maturity-assessment",
      message: "Starting Maturity Assessment...",
    },
    {
      patterns: [/generate ?(a)? ?report/i, /create report/i, /new report/i],
      url: "/reports",
      message: "Opening Report Builder...",
    },
    {
      patterns: [/add ?(new)? ?vendor/i, /new vendor/i, /create vendor/i],
      url: "/vendor-management",
      message: "Opening Vendor Management to add vendor...",
    },
    {
      patterns: [/submit ?(a)? ?dsar/i, /new dsar/i, /create dsar/i],
      url: "/dsars",
      message: "Opening DSAR submission...",
    },
    {
      patterns: [/start ?(a)? ?dpia/i, /run dpia/i, /new dpia/i],
      url: "/dpia",
      message: "Starting DPIA...",
    },
    {
      patterns: [/run ?(a)? ?scan/i, /compliance scan/i, /security scan/i],
      url: "/maturity-assessment",
      message: "Running compliance scan...",
    },
  ];

  for (const action of actionPatterns) {
    if (action.patterns.some((p) => p.test(lowerQuery))) {
      return { type: "action", message: action.message, url: action.url };
    }
  }

  const dataPatterns: Array<{ patterns: RegExp[]; message: string; data: Record<string, unknown> }> = [
    {
      patterns: [/show ?(my)? ?compliance score/i, /compliance score/i, /what('?s| is) my score/i],
      message: "Your current compliance score is 87%. This represents a 5% improvement from last month.",
      data: { score: 87, trend: "+5%", status: "Good" },
    },
    {
      patterns: [/list ?(all)? ?overdue tasks?/i, /overdue tasks?/i, /what('?s| is) overdue/i],
      message: "You have 3 overdue tasks: 1 policy review, 1 training module, and 1 vendor assessment.",
      data: { count: 3, items: ["Policy review", "Training module", "Vendor assessment"] },
    },
    {
      patterns: [/find ?(all)? ?gdpr controls?/i, /gdpr controls?/i, /show gdpr/i],
      message: "Found 24 GDPR controls. 21 are compliant, 2 need attention, and 1 is in progress.",
      data: { total: 24, compliant: 21, attention: 2, inProgress: 1 },
    },
    {
      patterns: [/how many dsars?/i, /dsar count/i, /pending dsars?/i],
      message: "You have 5 pending DSARs: 2 access requests, 2 deletion requests, and 1 portability request.",
      data: { pending: 5, access: 2, deletion: 2, portability: 1 },
    },
    {
      patterns: [/list ?(all)? ?policies/i, /show ?(all)? ?policies/i, /policy count/i],
      message: "You have 17 active policies. 15 are up-to-date, 2 require review.",
      data: { total: 17, upToDate: 15, needsReview: 2 },
    },
    {
      patterns: [/show ?(my)? ?training ?(progress)?/i, /training status/i, /course completion/i],
      message: "Your training progress: 8 of 12 modules completed (67%). Next deadline: Data Protection Essentials in 5 days.",
      data: { completed: 8, total: 12, percentage: 67 },
    },
  ];

  for (const data of dataPatterns) {
    if (data.patterns.some((p) => p.test(lowerQuery))) {
      return { type: "info", message: data.message, data: data.data };
    }
  }

  const helpPatterns: Array<{ patterns: RegExp[]; message: string }> = [
    {
      patterns: [/how do i ?(create|add) ?(a)? ?policy/i, /help ?(with)? ?policies/i],
      message: "To create a new policy: 1) Navigate to Policies, 2) Click 'Create Policy', 3) Select a template or start from scratch, 4) Fill in the required fields, 5) Submit for approval.",
    },
    {
      patterns: [/what is gdpr/i, /explain gdpr/i, /gdpr meaning/i],
      message: "GDPR (General Data Protection Regulation) is a EU regulation on data protection and privacy. It applies to organizations handling EU residents' personal data and requires lawful basis for processing, data subject rights, and breach notification within 72 hours.",
    },
    {
      patterns: [/what is dsar/i, /explain dsar/i, /dsar meaning/i],
      message: "A DSAR (Data Subject Access Request) is a formal request from an individual to access their personal data held by an organization. Under GDPR, you must respond within 30 days.",
    },
    {
      patterns: [/what is dpia/i, /explain dpia/i, /dpia meaning/i],
      message: "A DPIA (Data Protection Impact Assessment) is a process to identify and minimize data protection risks. It's required when processing is likely to result in high risk to individuals' rights.",
    },
    {
      patterns: [/how do i ?(run|perform) ?(an?)? ?assessment/i, /help ?(with)? ?assessment/i],
      message: "To run an assessment: 1) Go to Maturity Assessment, 2) Select the framework (GDPR, SOC2, etc.), 3) Answer the questionnaire, 4) Review your score and recommendations, 5) Create remediation tasks.",
    },
    {
      patterns: [/how do i ?(add|manage) ?vendors?/i, /help ?(with)? ?vendors?/i],
      message: "To add a vendor: 1) Navigate to Vendor Management, 2) Click 'Add Vendor', 3) Complete the vendor profile, 4) Assign a risk tier, 5) Schedule recurring assessments.",
    },
    {
      patterns: [/help/i, /what can you do/i, /commands?/i, /how to use/i],
      message: "I can help you navigate the platform, look up compliance data, perform quick actions, and explain concepts. Try: 'Go to dashboard', 'Show my compliance score', 'Create new policy', or 'What is GDPR?'",
    },
  ];

  for (const help of helpPatterns) {
    if (help.patterns.some((p) => p.test(lowerQuery))) {
      return { type: "help", message: help.message };
    }
  }

  return null;
}

export function CommandInterface() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const isAuthenticated = !!user;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [recentCommands, setRecentCommands] = useState<RecentCommand[]>(() => getRecentCommandsFromStorage());
  const [, setLocation] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);

  const preferencesQuery = useQuery<UserPreferences | null>({
    queryKey: ["/api/user/preferences"],
    enabled: isAuthenticated && !isAuthLoading,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const preferences = preferencesQuery.data;
  const isPreferencesLoaded = preferencesQuery.isFetched;

  const updatePreferencesMutation = useMutation({
    mutationFn: async (newRecentCommands: RecentCommand[]) => {
      return apiRequest("PATCH", "/api/user/preferences", { recentCommands: newRecentCommands });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/preferences"] });
    },
  });

  useEffect(() => {
    if (preferences?.recentCommands && preferences.recentCommands.length > 0) {
      syncStorageWithDatabase(preferences.recentCommands);
      setRecentCommands(preferences.recentCommands);
    }
  }, [preferences?.recentCommands]);

  useEffect(() => {
    if (open) {
      setRecentCommands(getRecentCommandsFromStorage());
    }
  }, [open]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleOpenChange = useCallback((newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setQuery("");
      setAiResponse(null);
      setIsProcessing(false);
    }
  }, []);

  const saveRecentCommand = useCallback((inputQuery: string) => {
    const existingCommands = isPreferencesLoaded && preferences?.recentCommands 
      ? preferences.recentCommands 
      : recentCommands;
    const updated = saveRecentCommandToStorage(inputQuery, existingCommands);
    setRecentCommands(updated);

    if (isAuthenticated && isPreferencesLoaded) {
      updatePreferencesMutation.mutate(updated);
    }
  }, [recentCommands, isAuthenticated, isPreferencesLoaded, preferences, updatePreferencesMutation]);

  const processQuery = useCallback(
    async (inputQuery: string) => {
      if (!inputQuery.trim()) return;

      setIsProcessing(true);
      setAiResponse(null);

      await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 400));

      const response = parseNaturalLanguage(inputQuery);

      if (response) {
        saveRecentCommand(inputQuery);
        setAiResponse(response);

        if (response.url) {
          setTimeout(() => {
            setLocation(response.url!);
            handleOpenChange(false);
          }, 800);
        }
      } else {
        setAiResponse({
          type: "help",
          message: `I'm not sure how to help with "${inputQuery}". Try commands like "Go to dashboard", "Show my compliance score", or "What is GDPR?"`,
        });
      }

      setIsProcessing(false);
    },
    [setLocation, handleOpenChange, saveRecentCommand]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && query.trim() && !isProcessing) {
        e.preventDefault();
        processQuery(query);
      }
    },
    [query, isProcessing, processQuery]
  );

  const navigateTo = useCallback(
    (url: string) => {
      setLocation(url);
      handleOpenChange(false);
    },
    [setLocation, handleOpenChange]
  );

  const navigationSuggestions: CommandSuggestion[] = [
    {
      id: "nav-dashboard",
      title: "Go to Dashboard",
      description: "View your compliance overview",
      category: "navigation",
      icon: LayoutDashboard,
      action: () => navigateTo("/dashboard"),
      keywords: ["dashboard", "home", "overview"],
    },
    {
      id: "nav-policies",
      title: "Open Policies",
      description: "Manage privacy policies",
      category: "navigation",
      icon: FileText,
      action: () => navigateTo("/policies"),
      keywords: ["policies", "documents"],
    },
    {
      id: "nav-training",
      title: "Show Training",
      description: "Access training center",
      category: "navigation",
      icon: GraduationCap,
      action: () => navigateTo("/training"),
      keywords: ["training", "courses", "learn"],
    },
    {
      id: "nav-data",
      title: "Data Inventory",
      description: "View data assets",
      category: "navigation",
      icon: Database,
      action: () => navigateTo("/data-inventory"),
      keywords: ["data", "inventory", "assets"],
    },
    {
      id: "nav-dsars",
      title: "DSAR Management",
      description: "Handle data requests",
      category: "navigation",
      icon: Users,
      action: () => navigateTo("/dsars"),
      keywords: ["dsar", "requests", "subjects"],
    },
    {
      id: "nav-vendors",
      title: "Vendor Management",
      description: "Manage third parties",
      category: "navigation",
      icon: Building2,
      action: () => navigateTo("/vendor-management"),
      keywords: ["vendors", "suppliers", "third-party"],
    },
  ];

  const actionSuggestions: CommandSuggestion[] = [
    {
      id: "action-policy",
      title: "Create New Policy",
      description: "Start a new privacy policy",
      category: "action",
      icon: Plus,
      action: () => navigateTo("/policies"),
      keywords: ["create", "new", "policy", "add"],
    },
    {
      id: "action-assessment",
      title: "Start Assessment",
      description: "Run a compliance assessment",
      category: "action",
      icon: Play,
      action: () => navigateTo("/maturity-assessment"),
      keywords: ["start", "assessment", "evaluate"],
    },
    {
      id: "action-report",
      title: "Generate Report",
      description: "Create compliance reports",
      category: "action",
      icon: FileBarChart,
      action: () => navigateTo("/reports"),
      keywords: ["generate", "report", "export"],
    },
    {
      id: "action-dpia",
      title: "Start DPIA",
      description: "Begin impact assessment",
      category: "action",
      icon: ClipboardCheck,
      action: () => navigateTo("/dpia"),
      keywords: ["dpia", "impact", "assessment"],
    },
  ];

  const dataSuggestions: CommandSuggestion[] = [
    {
      id: "data-score",
      title: "Show my compliance score",
      description: "View current compliance status",
      category: "data",
      icon: Target,
      action: () => processQuery("Show my compliance score"),
      keywords: ["score", "compliance", "status"],
    },
    {
      id: "data-tasks",
      title: "List overdue tasks",
      description: "See pending compliance tasks",
      category: "data",
      icon: ListTodo,
      action: () => processQuery("List overdue tasks"),
      keywords: ["overdue", "tasks", "pending"],
    },
    {
      id: "data-gdpr",
      title: "Find GDPR controls",
      description: "Search GDPR control status",
      category: "data",
      icon: Shield,
      action: () => processQuery("Find GDPR controls"),
      keywords: ["gdpr", "controls", "find"],
    },
  ];

  const helpSuggestions: CommandSuggestion[] = [
    {
      id: "help-policy",
      title: "How do I create a policy?",
      description: "Get help with policies",
      category: "help",
      icon: HelpCircle,
      action: () => processQuery("How do I create a policy?"),
      keywords: ["how", "policy", "help"],
    },
    {
      id: "help-gdpr",
      title: "What is GDPR?",
      description: "Learn about regulations",
      category: "help",
      icon: BookOpen,
      action: () => processQuery("What is GDPR?"),
      keywords: ["what", "gdpr", "explain"],
    },
    {
      id: "help-dsar",
      title: "Explain DSAR",
      description: "Understand data requests",
      category: "help",
      icon: MessageSquare,
      action: () => processQuery("What is DSAR?"),
      keywords: ["explain", "dsar", "meaning"],
    },
  ];

  const getCategoryIcon = (category: CommandCategory) => {
    switch (category) {
      case "navigation":
        return Compass;
      case "action":
        return Play;
      case "data":
        return Search;
      case "help":
        return HelpCircle;
    }
  };

  const getCategoryLabel = (category: CommandCategory) => {
    switch (category) {
      case "navigation":
        return "Navigation";
      case "action":
        return "Quick Actions";
      case "data":
        return "Data Lookup";
      case "help":
        return "Help";
    }
  };

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange}>
      <div className="flex items-center border-b px-3" data-testid="command-interface-header">
        <Sparkles className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything... Try 'Go to dashboard' or 'What is GDPR?'"
          className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
          data-testid="input-command-interface"
        />
        {isProcessing && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>

      <CommandList className="max-h-[400px]" data-testid="command-interface-list">
        {aiResponse && (
          <div className="p-4 border-b" data-testid="command-interface-response">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {aiResponse.type === "navigate" && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
                {aiResponse.type === "action" && <Play className="h-4 w-4 text-muted-foreground" />}
                {aiResponse.type === "info" && <AlertCircle className="h-4 w-4 text-muted-foreground" />}
                {aiResponse.type === "help" && <HelpCircle className="h-4 w-4 text-muted-foreground" />}
              </div>
              <div className="flex-1">
                <p className="text-sm" data-testid="text-ai-response">{aiResponse.message}</p>
                {aiResponse.data && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {Object.entries(aiResponse.data).slice(0, 4).map(([key, value]) => (
                      <Badge key={key} variant="secondary" className="text-xs">
                        {key}: {String(value)}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {!aiResponse && !isProcessing && (
          <>
            {recentCommands.length > 0 && (
              <>
                <CommandGroup heading="Recent Commands">
                  {recentCommands.map((cmd) => (
                    <CommandItem
                      key={cmd.id}
                      value={`recent ${cmd.query}`}
                      onSelect={() => {
                        setQuery(cmd.query);
                        processQuery(cmd.query);
                      }}
                      data-testid={`command-recent-${cmd.id}`}
                    >
                      <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span>{cmd.query}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            <CommandGroup heading="Navigation">
              {navigationSuggestions.map((suggestion) => (
                <CommandItem
                  key={suggestion.id}
                  value={`${suggestion.title} ${suggestion.keywords.join(" ")}`}
                  onSelect={suggestion.action}
                  data-testid={`command-${suggestion.id}`}
                >
                  <suggestion.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <span>{suggestion.title}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{suggestion.description}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Quick Actions">
              {actionSuggestions.map((suggestion) => (
                <CommandItem
                  key={suggestion.id}
                  value={`${suggestion.title} ${suggestion.keywords.join(" ")}`}
                  onSelect={suggestion.action}
                  data-testid={`command-${suggestion.id}`}
                >
                  <suggestion.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <span>{suggestion.title}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{suggestion.description}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Data Lookup">
              {dataSuggestions.map((suggestion) => (
                <CommandItem
                  key={suggestion.id}
                  value={`${suggestion.title} ${suggestion.keywords.join(" ")}`}
                  onSelect={suggestion.action}
                  data-testid={`command-${suggestion.id}`}
                >
                  <suggestion.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <span>{suggestion.title}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{suggestion.description}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Help">
              {helpSuggestions.map((suggestion) => (
                <CommandItem
                  key={suggestion.id}
                  value={`${suggestion.title} ${suggestion.keywords.join(" ")}`}
                  onSelect={suggestion.action}
                  data-testid={`command-${suggestion.id}`}
                >
                  <suggestion.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <span>{suggestion.title}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{suggestion.description}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {!aiResponse && !isProcessing && query.length > 2 && (
          <CommandEmpty>
            Press Enter to ask: "{query}"
          </CommandEmpty>
        )}
      </CommandList>
    </CommandDialog>
  );
}
