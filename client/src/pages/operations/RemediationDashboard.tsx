import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  Target,
  TrendingUp,
  Calendar,
  User,
  FileText,
  RefreshCw,
  Filter,
  ArrowRight,
  Zap,
  Shield,
  XCircle,
  AlertCircle,
  ListChecks
} from "lucide-react";

interface RemediationItem {
  id: string;
  title: string;
  description: string;
  framework: string;
  controlId: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "in_progress" | "pending_review" | "completed" | "overdue";
  owner: string;
  dueDate: string;
  createdDate: string;
  progress: number;
  blockers: string[];
  evidenceRequired: string[];
  relatedFindings: number;
}

interface FrameworkProgress {
  framework: string;
  totalItems: number;
  completedItems: number;
  inProgressItems: number;
  overdueItems: number;
  percentComplete: number;
}

const remediationItems: RemediationItem[] = [
  {
    id: "rem-001",
    title: "Implement Multi-Factor Authentication for Admin Access",
    description: "All administrative access to production systems must require MFA per SOC 2 CC6.1",
    framework: "SOC 2",
    controlId: "CC6.1",
    severity: "critical",
    status: "in_progress",
    owner: "Security Team",
    dueDate: "2025-01-15",
    createdDate: "2024-11-20",
    progress: 65,
    blockers: [],
    evidenceRequired: ["MFA configuration screenshots", "User access logs", "Policy documentation"],
    relatedFindings: 3
  },
  {
    id: "rem-002",
    title: "Document Data Retention and Deletion Procedures",
    description: "Establish and document data retention schedules compliant with GDPR Article 17",
    framework: "GDPR",
    controlId: "Art. 17",
    severity: "high",
    status: "pending_review",
    owner: "DPO",
    dueDate: "2025-01-10",
    createdDate: "2024-12-01",
    progress: 90,
    blockers: [],
    evidenceRequired: ["Retention policy document", "Deletion procedure SOP", "Audit trail samples"],
    relatedFindings: 2
  },
  {
    id: "rem-003",
    title: "Establish Incident Response Playbooks",
    description: "Create and test incident response procedures for security events per DORA requirements",
    framework: "DORA",
    controlId: "Art. 17",
    severity: "high",
    status: "in_progress",
    owner: "CISO",
    dueDate: "2025-01-20",
    createdDate: "2024-11-15",
    progress: 45,
    blockers: ["Pending legal review of notification procedures"],
    evidenceRequired: ["Incident playbooks", "Tabletop exercise results", "Communication templates"],
    relatedFindings: 4
  },
  {
    id: "rem-004",
    title: "Implement Change Management Controls",
    description: "Establish formal change management process with approval workflows per SOC 2 CC8.1",
    framework: "SOC 2",
    controlId: "CC8.1",
    severity: "high",
    status: "overdue",
    owner: "Engineering Lead",
    dueDate: "2024-12-20",
    createdDate: "2024-10-01",
    progress: 30,
    blockers: ["Resource constraints", "Tool selection pending"],
    evidenceRequired: ["Change management policy", "Approval workflow screenshots", "Change logs"],
    relatedFindings: 5
  },
  {
    id: "rem-005",
    title: "Complete Privacy Impact Assessment for New L2 Features",
    description: "Conduct PIA for Layer-2 bridging functionality per PIPEDA requirements",
    framework: "PIPEDA",
    controlId: "4.1",
    severity: "medium",
    status: "open",
    owner: "Privacy Team",
    dueDate: "2025-02-01",
    createdDate: "2024-12-15",
    progress: 0,
    blockers: [],
    evidenceRequired: ["PIA report", "Risk mitigation plan", "Stakeholder sign-off"],
    relatedFindings: 1
  },
  {
    id: "rem-006",
    title: "Implement Consent Management for Japanese Users",
    description: "Deploy consent collection mechanism compliant with APPI for Japanese jurisdiction",
    framework: "APPI",
    controlId: "Art. 23",
    severity: "high",
    status: "in_progress",
    owner: "Product Team",
    dueDate: "2025-01-25",
    createdDate: "2024-12-01",
    progress: 55,
    blockers: [],
    evidenceRequired: ["Consent UI screenshots", "Data flow diagrams", "Legal review"],
    relatedFindings: 2
  },
  {
    id: "rem-007",
    title: "Establish Vendor Risk Assessment Program",
    description: "Create third-party risk assessment process per SOC 2 CC9.2",
    framework: "SOC 2",
    controlId: "CC9.2",
    severity: "medium",
    status: "completed",
    owner: "Compliance Team",
    dueDate: "2024-12-15",
    createdDate: "2024-10-15",
    progress: 100,
    blockers: [],
    evidenceRequired: ["Vendor assessment template", "Risk scoring methodology", "Vendor inventory"],
    relatedFindings: 2
  },
  {
    id: "rem-008",
    title: "Deploy Smart Contract Security Monitoring",
    description: "Implement continuous monitoring for smart contract vulnerabilities per MiCA requirements",
    framework: "MiCA",
    controlId: "Art. 68",
    severity: "critical",
    status: "open",
    owner: "Blockchain Team",
    dueDate: "2025-01-30",
    createdDate: "2024-12-20",
    progress: 10,
    blockers: ["Vendor evaluation in progress"],
    evidenceRequired: ["Monitoring tool config", "Alert thresholds", "Incident response integration"],
    relatedFindings: 3
  },
  {
    id: "rem-009",
    title: "Travel Rule Compliance Implementation",
    description: "Implement VASP-to-VASP information sharing for transactions above threshold",
    framework: "JFSA",
    controlId: "Travel Rule",
    severity: "critical",
    status: "in_progress",
    owner: "Compliance Team",
    dueDate: "2025-01-18",
    createdDate: "2024-11-01",
    progress: 70,
    blockers: [],
    evidenceRequired: ["VASP integration docs", "Transaction logs", "Threshold configuration"],
    relatedFindings: 4
  },
  {
    id: "rem-010",
    title: "Establish Business Continuity Plan",
    description: "Document and test BCP/DR procedures per DORA Article 11",
    framework: "DORA",
    controlId: "Art. 11",
    severity: "high",
    status: "pending_review",
    owner: "Operations",
    dueDate: "2025-01-12",
    createdDate: "2024-11-10",
    progress: 85,
    blockers: [],
    evidenceRequired: ["BCP document", "DR test results", "RTO/RPO metrics"],
    relatedFindings: 2
  },
  {
    id: "rem-011",
    title: "Establish Security Awareness Training Program",
    description: "Implement mandatory security training for all employees per SOC 2 CC1.4",
    framework: "SOC 2",
    controlId: "CC1.4",
    severity: "high",
    status: "open",
    owner: "HR/Security",
    dueDate: "2025-02-01",
    createdDate: "2024-12-18",
    progress: 0,
    blockers: ["Budget approval pending", "Training vendor selection in progress"],
    evidenceRequired: ["Training curriculum", "Completion certificates", "Phishing test results"],
    relatedFindings: 2
  },
  {
    id: "rem-012",
    title: "Implement Log Monitoring and Alerting",
    description: "Deploy centralized logging with real-time alerting per SOC 2 CC7.2",
    framework: "SOC 2",
    controlId: "CC7.2",
    severity: "critical",
    status: "in_progress",
    owner: "Security Team",
    dueDate: "2025-01-25",
    createdDate: "2024-11-25",
    progress: 40,
    blockers: ["Technical infrastructure gaps", "SIEM tool integration pending"],
    evidenceRequired: ["Log aggregation config", "Alert rules documentation", "Incident escalation matrix"],
    relatedFindings: 4
  },
  {
    id: "rem-013",
    title: "Document Encryption Standards",
    description: "Establish encryption-at-rest and in-transit policies per SOC 2 CC6.7",
    framework: "SOC 2",
    controlId: "CC6.7",
    severity: "high",
    status: "in_progress",
    owner: "Engineering Lead",
    dueDate: "2025-01-20",
    createdDate: "2024-12-05",
    progress: 60,
    blockers: [],
    evidenceRequired: ["Encryption policy document", "Key management procedures", "Certificate inventory"],
    relatedFindings: 3
  },
  {
    id: "rem-014",
    title: "Establish Risk Assessment Process",
    description: "Implement formal risk assessment methodology per SOC 2 CC3.1",
    framework: "SOC 2",
    controlId: "CC3.1",
    severity: "critical",
    status: "overdue",
    owner: "Compliance Team",
    dueDate: "2024-12-15",
    createdDate: "2024-10-10",
    progress: 25,
    blockers: ["Resource constraints - no dedicated compliance officer", "Third-party consultant delays"],
    evidenceRequired: ["Risk assessment methodology", "Risk register", "Risk treatment plans"],
    relatedFindings: 6
  },
  {
    id: "rem-015",
    title: "Implement Access Review Process",
    description: "Establish periodic user access reviews per SOC 2 CC6.2",
    framework: "SOC 2",
    controlId: "CC6.2",
    severity: "high",
    status: "in_progress",
    owner: "IT Admin",
    dueDate: "2025-01-30",
    createdDate: "2024-12-01",
    progress: 35,
    blockers: ["Manual process - automation needed"],
    evidenceRequired: ["Access review policy", "Review completion logs", "Remediation evidence"],
    relatedFindings: 3
  }
];

const frameworkProgress: FrameworkProgress[] = [
  { framework: "SOC 2", totalItems: 18, completedItems: 6, inProgressItems: 8, overdueItems: 2, percentComplete: 33 },
  { framework: "GDPR", totalItems: 12, completedItems: 9, inProgressItems: 2, overdueItems: 0, percentComplete: 75 },
  { framework: "MiCA", totalItems: 10, completedItems: 3, inProgressItems: 4, overdueItems: 0, percentComplete: 30 },
  { framework: "DORA", totalItems: 8, completedItems: 4, inProgressItems: 3, overdueItems: 0, percentComplete: 50 },
  { framework: "PIPEDA", totalItems: 6, completedItems: 4, inProgressItems: 1, overdueItems: 0, percentComplete: 67 },
  { framework: "APPI/JFSA", totalItems: 9, completedItems: 5, inProgressItems: 3, overdueItems: 0, percentComplete: 56 }
];

export default function RemediationDashboard() {
  const [activeTab, setActiveTab] = useState("all");
  const [frameworkFilter, setFrameworkFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [itemProgress, setItemProgress] = useState<Record<string, number>>({});
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "in_progress": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "pending_review": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "open": return "bg-gray-500/20 text-gray-400 border-gray-500/30";
      case "overdue": return "bg-red-600/30 text-red-300 border-red-600/40";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-600/30 text-red-300 border-red-600/40";
      case "high": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "medium": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "low": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case "in_progress": return <Zap className="h-4 w-4 text-blue-400" />;
      case "pending_review": return <Clock className="h-4 w-4 text-purple-400" />;
      case "open": return <AlertCircle className="h-4 w-4 text-gray-400" />;
      case "overdue": return <XCircle className="h-4 w-4 text-red-400" />;
      default: return null;
    }
  };

  const filteredItems = remediationItems.filter(item => {
    if (activeTab !== "all" && item.status !== activeTab) return false;
    if (frameworkFilter !== "all" && item.framework !== frameworkFilter) return false;
    if (severityFilter !== "all" && item.severity !== severityFilter) return false;
    return true;
  });

  const stats = {
    total: remediationItems.length,
    completed: remediationItems.filter(i => i.status === "completed").length,
    inProgress: remediationItems.filter(i => i.status === "in_progress").length,
    overdue: remediationItems.filter(i => i.status === "overdue").length,
    critical: remediationItems.filter(i => i.severity === "critical" && i.status !== "completed").length
  };

  const overallProgress = Math.round((stats.completed / stats.total) * 100);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Target className="h-6 w-6 text-primary" />
            Remediation Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Track and manage compliance corrective actions across all frameworks</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" data-testid="button-refresh" onClick={() => { setRefreshing(true); setTimeout(() => { setRefreshing(false); toast({ title: "Refreshed", description: "Remediation data has been refreshed." }); }, 1200); }}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Button size="sm" data-testid="button-add-item" onClick={() => setShowAddForm(!showAddForm)}>
            <ListChecks className="h-4 w-4 mr-2" />
            {showAddForm ? "Cancel" : "Add Item"}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Progress</p>
                <p className="text-2xl font-bold" data-testid="text-overall-progress">{overallProgress}%</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
            </div>
            <Progress value={overallProgress} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="text-2xl font-bold" data-testid="text-total-items">{stats.total}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{stats.completed} completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold" data-testid="text-in-progress">{stats.inProgress}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Zap className="h-6 w-6 text-blue-400" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Active remediation</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-red-400" data-testid="text-overdue">{stats.overdue}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-400" />
              </div>
            </div>
            <p className="text-xs text-red-400 mt-2">Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Open</p>
                <p className="text-2xl font-bold text-orange-400" data-testid="text-critical">{stats.critical}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                <Shield className="h-6 w-6 text-orange-400" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">High priority</p>
          </CardContent>
        </Card>
      </div>

      {/* Framework Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Framework Progress</CardTitle>
          <CardDescription>Remediation status by compliance framework</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {frameworkProgress.map((fw) => (
              <div key={fw.framework} className="p-4 rounded-lg bg-muted/30" data-testid={`card-framework-${fw.framework.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">{fw.framework}</span>
                  <span className="text-sm text-muted-foreground">{fw.completedItems}/{fw.totalItems}</span>
                </div>
                <Progress value={fw.percentComplete} className="mb-2" />
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-green-400">{fw.completedItems} done</span>
                  <span className="text-blue-400">{fw.inProgressItems} active</span>
                  {fw.overdueItems > 0 && <span className="text-red-400">{fw.overdueItems} overdue</span>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters and Item List */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filters:</span>
        </div>
        <Select value={frameworkFilter} onValueChange={setFrameworkFilter}>
          <SelectTrigger className="w-40" data-testid="select-framework-filter">
            <SelectValue placeholder="Framework" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Frameworks</SelectItem>
            <SelectItem value="SOC 2">SOC 2</SelectItem>
            <SelectItem value="GDPR">GDPR</SelectItem>
            <SelectItem value="MiCA">MiCA</SelectItem>
            <SelectItem value="DORA">DORA</SelectItem>
            <SelectItem value="PIPEDA">PIPEDA</SelectItem>
            <SelectItem value="APPI">APPI</SelectItem>
            <SelectItem value="JFSA">JFSA</SelectItem>
          </SelectContent>
        </Select>
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-32" data-testid="select-severity-filter">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-remediation-status">
          <TabsTrigger value="all" data-testid="tab-all">All ({remediationItems.length})</TabsTrigger>
          <TabsTrigger value="open" data-testid="tab-open">Open</TabsTrigger>
          <TabsTrigger value="in_progress" data-testid="tab-in-progress">In Progress</TabsTrigger>
          <TabsTrigger value="pending_review" data-testid="tab-pending-review">Pending Review</TabsTrigger>
          <TabsTrigger value="overdue" data-testid="tab-overdue">Overdue</TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <Card key={item.id} className="hover-elevate" data-testid={`card-remediation-${item.id}`}>
                <CardContent className="pt-6">
                  <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        {getStatusIcon(item.status)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-semibold">{item.title}</h3>
                            <Badge variant="outline" className="text-xs">{item.framework}</Badge>
                            <Badge variant="outline" className="text-xs">{item.controlId}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                          
                          <div className="flex items-center gap-4 flex-wrap text-sm">
                            <div className="flex items-center gap-1">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span>{item.owner}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>Due: {item.dueDate}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              <span>{item.relatedFindings} findings</span>
                            </div>
                          </div>

                          {item.blockers?.length > 0 && (
                            <div className="mt-3 p-2 rounded bg-red-500/10 border border-red-500/20">
                              <p className="text-xs text-red-400 font-medium">Blockers:</p>
                              <ul className="text-xs text-red-300 mt-1">
                                {(item.blockers || []).map((b, i) => (
                                  <li key={i}>- {b}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 lg:w-64">
                      <div className="flex items-center gap-2">
                        <Badge className={getSeverityColor(item.severity)}>
                          {item.severity.toUpperCase()}
                        </Badge>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status.replace("_", " ").toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{item.progress}%</span>
                        </div>
                        <Progress value={item.progress} />
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="flex-1" data-testid={`button-view-${item.id}`} onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}>
                          View Details
                        </Button>
                        <Button size="sm" variant="ghost" data-testid={`button-update-${item.id}`} onClick={() => { setItemProgress(prev => ({ ...prev, [item.id]: Math.min(100, (prev[item.id] ?? item.progress) + 10) })); toast({ title: "Progress Updated", description: `${item.title} — progress: ${Math.min(100, (itemProgress[item.id] ?? item.progress) + 10)}%` }); }}>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredItems.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <ListChecks className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No remediation items match your filters</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
