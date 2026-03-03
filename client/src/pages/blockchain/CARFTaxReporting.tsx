import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Calendar,
  Users,
  FileText,
  Globe,
  Download,
  CheckCircle,
  AlertTriangle,
  Clock,
  Building2,
  Shield,
  TrendingUp,
  ArrowRight,
  Info,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { differenceInDays, format } from "date-fns";

const CARF_DEADLINE = new Date("2026-01-01T00:00:00Z");

interface AggregatedTransaction {
  id: string;
  userId: string;
  userCountry: string;
  userTIN: string;
  totalProceeds: number;
  totalCostBasis: number;
  transactionCount: number;
  assetTypes: string[];
  reportingYear: number;
  status: "complete" | "pending_tin" | "pending_residency" | "ready";
}

interface JurisdictionData {
  code: string;
  name: string;
  usersCount: number;
  transactionsCount: number;
  totalVolume: number;
  templateStatus: "ready" | "pending" | "not_required";
  submissionDeadline: string;
}

interface DataCollectionItem {
  id: string;
  category: string;
  item: string;
  status: "complete" | "partial" | "missing";
  coverage: number;
  priority: "high" | "medium" | "low";
}

const SEED_TRANSACTIONS: AggregatedTransaction[] = [
  { id: "1", userId: "USR-001", userCountry: "DE", userTIN: "DE123456789", totalProceeds: 125000, totalCostBasis: 98000, transactionCount: 45, assetTypes: ["BTC", "ETH"], reportingYear: 2026, status: "ready" },
  { id: "2", userId: "USR-002", userCountry: "FR", userTIN: "FR987654321", totalProceeds: 89000, totalCostBasis: 72000, transactionCount: 32, assetTypes: ["BTC", "SOL"], reportingYear: 2026, status: "ready" },
  { id: "3", userId: "USR-003", userCountry: "NL", userTIN: "NL456789123", totalProceeds: 234000, totalCostBasis: 180000, transactionCount: 78, assetTypes: ["ETH", "USDC"], reportingYear: 2026, status: "complete" },
  { id: "4", userId: "USR-004", userCountry: "DE", userTIN: "", totalProceeds: 56000, totalCostBasis: 48000, transactionCount: 23, assetTypes: ["BTC"], reportingYear: 2026, status: "pending_tin" },
  { id: "5", userId: "USR-005", userCountry: "IT", userTIN: "IT789123456", totalProceeds: 178000, totalCostBasis: 145000, transactionCount: 56, assetTypes: ["BTC", "ETH", "XRP"], reportingYear: 2026, status: "ready" },
  { id: "6", userId: "USR-006", userCountry: "ES", userTIN: "ES321654987", totalProceeds: 67000, totalCostBasis: 58000, transactionCount: 19, assetTypes: ["ETH"], reportingYear: 2026, status: "ready" },
  { id: "7", userId: "USR-007", userCountry: "AT", userTIN: "", totalProceeds: 145000, totalCostBasis: 112000, transactionCount: 41, assetTypes: ["BTC", "DOT"], reportingYear: 2026, status: "pending_tin" },
  { id: "8", userId: "USR-008", userCountry: "BE", userTIN: "BE654987321", totalProceeds: 92000, totalCostBasis: 78000, transactionCount: 28, assetTypes: ["ETH", "MATIC"], reportingYear: 2026, status: "complete" },
  { id: "9", userId: "USR-009", userCountry: "PT", userTIN: "PT147258369", totalProceeds: 43000, totalCostBasis: 38000, transactionCount: 15, assetTypes: ["BTC"], reportingYear: 2026, status: "ready" },
  { id: "10", userId: "USR-010", userCountry: "IE", userTIN: "", totalProceeds: 312000, totalCostBasis: 256000, transactionCount: 94, assetTypes: ["BTC", "ETH", "SOL"], reportingYear: 2026, status: "pending_residency" },
];

const JURISDICTIONS: JurisdictionData[] = [
  { code: "DE", name: "Germany", usersCount: 1245, transactionsCount: 45678, totalVolume: 12500000, templateStatus: "ready", submissionDeadline: "2026-03-31" },
  { code: "FR", name: "France", usersCount: 892, transactionsCount: 32456, totalVolume: 8900000, templateStatus: "ready", submissionDeadline: "2026-03-31" },
  { code: "NL", name: "Netherlands", usersCount: 567, transactionsCount: 21345, totalVolume: 5670000, templateStatus: "ready", submissionDeadline: "2026-02-28" },
  { code: "IT", name: "Italy", usersCount: 734, transactionsCount: 28901, totalVolume: 7340000, templateStatus: "pending", submissionDeadline: "2026-04-30" },
  { code: "ES", name: "Spain", usersCount: 456, transactionsCount: 17823, totalVolume: 4560000, templateStatus: "ready", submissionDeadline: "2026-03-31" },
  { code: "AT", name: "Austria", usersCount: 234, transactionsCount: 9123, totalVolume: 2340000, templateStatus: "ready", submissionDeadline: "2026-03-31" },
  { code: "BE", name: "Belgium", usersCount: 189, transactionsCount: 7456, totalVolume: 1890000, templateStatus: "pending", submissionDeadline: "2026-03-31" },
  { code: "PT", name: "Portugal", usersCount: 145, transactionsCount: 5678, totalVolume: 1450000, templateStatus: "ready", submissionDeadline: "2026-04-30" },
  { code: "IE", name: "Ireland", usersCount: 312, transactionsCount: 12345, totalVolume: 3120000, templateStatus: "ready", submissionDeadline: "2026-03-31" },
  { code: "PL", name: "Poland", usersCount: 278, transactionsCount: 10987, totalVolume: 2780000, templateStatus: "pending", submissionDeadline: "2026-04-30" },
];

const DATA_COLLECTION_ITEMS: DataCollectionItem[] = [
  { id: "1", category: "User Identification", item: "Tax Identification Numbers (TINs)", status: "partial", coverage: 78, priority: "high" },
  { id: "2", category: "User Identification", item: "Legal Names", status: "complete", coverage: 100, priority: "high" },
  { id: "3", category: "User Identification", item: "Date of Birth", status: "complete", coverage: 98, priority: "medium" },
  { id: "4", category: "Residency", item: "Tax Residency Country", status: "partial", coverage: 85, priority: "high" },
  { id: "5", category: "Residency", item: "Residential Address", status: "partial", coverage: 82, priority: "medium" },
  { id: "6", category: "Residency", item: "Dual Residency Declarations", status: "missing", coverage: 23, priority: "low" },
  { id: "7", category: "Transaction History", item: "Acquisition Transactions", status: "complete", coverage: 100, priority: "high" },
  { id: "8", category: "Transaction History", item: "Disposal Transactions", status: "complete", coverage: 100, priority: "high" },
  { id: "9", category: "Transaction History", item: "Cost Basis Records", status: "partial", coverage: 91, priority: "high" },
  { id: "10", category: "Transaction History", item: "Fair Market Values", status: "complete", coverage: 100, priority: "medium" },
  { id: "11", category: "Asset Classification", item: "Crypto Asset Types", status: "complete", coverage: 100, priority: "medium" },
  { id: "12", category: "Asset Classification", item: "Wallet Addresses", status: "complete", coverage: 100, priority: "low" },
];

const CARF_REQUIREMENTS = [
  { title: "Reportable Crypto-Assets", description: "Cryptocurrencies, stablecoins, and certain NFTs used as payment or investment" },
  { title: "Reportable Persons", description: "Individuals and entities with tax residency in participating jurisdictions" },
  { title: "Reportable Transactions", description: "Exchanges, transfers, and retail payments exceeding thresholds" },
  { title: "Due Diligence", description: "Collect TINs, residency information, and verify user identities" },
  { title: "Annual Reporting", description: "Submit reports to relevant tax authorities by jurisdiction deadlines" },
  { title: "Data Retention", description: "Maintain records for minimum 5 years after reporting period" },
];

function formatCurrency(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(1)}K`;
  return `$${value.toLocaleString()}`;
}

function StatusBadge({ status }: { status: AggregatedTransaction["status"] }) {
  const config = {
    complete: { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-700 dark:text-green-400", icon: CheckCircle, label: "Complete" },
    ready: { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-400", icon: CheckCircle, label: "Ready" },
    pending_tin: { bg: "bg-yellow-100 dark:bg-yellow-900/30", text: "text-yellow-700 dark:text-yellow-400", icon: AlertTriangle, label: "Missing TIN" },
    pending_residency: { bg: "bg-orange-100 dark:bg-orange-900/30", text: "text-orange-700 dark:text-orange-400", icon: Clock, label: "Pending Residency" },
  };
  const { bg, text, icon: Icon, label } = config[status];
  return (
    <Badge variant="outline" className={`${bg} ${text} border-0`}>
      <Icon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
}

function TemplateStatusBadge({ status }: { status: JurisdictionData["templateStatus"] }) {
  const config = {
    ready: { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-700 dark:text-green-400", label: "Ready" },
    pending: { bg: "bg-yellow-100 dark:bg-yellow-900/30", text: "text-yellow-700 dark:text-yellow-400", label: "Pending" },
    not_required: { bg: "bg-gray-100 dark:bg-gray-900/30", text: "text-gray-700 dark:text-gray-400", label: "Not Required" },
  };
  const { bg, text, label } = config[status];
  return (
    <Badge variant="outline" className={`${bg} ${text} border-0`}>
      {label}
    </Badge>
  );
}

function DataStatusIcon({ status }: { status: DataCollectionItem["status"] }) {
  if (status === "complete") return <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />;
  if (status === "partial") return <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />;
  return <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />;
}

export default function CARFTaxReporting() {
  const [selectedYear, setSelectedYear] = useState("2026");
  const [activeTab, setActiveTab] = useState("overview");

  const daysUntilDeadline = useMemo(() => {
    return differenceInDays(CARF_DEADLINE, new Date());
  }, []);

  const deadlineUrgency = daysUntilDeadline <= 30 ? "critical" : daysUntilDeadline <= 90 ? "warning" : "normal";

  const totalUsers = JURISDICTIONS.reduce((sum, j) => sum + j.usersCount, 0);
  const totalTransactions = JURISDICTIONS.reduce((sum, j) => sum + j.transactionsCount, 0);
  const totalVolume = JURISDICTIONS.reduce((sum, j) => sum + j.totalVolume, 0);
  const jurisdictionsCount = JURISDICTIONS.length;

  const readyReports = SEED_TRANSACTIONS.filter(t => t.status === "ready" || t.status === "complete").length;
  const pendingReports = SEED_TRANSACTIONS.filter(t => t.status === "pending_tin" || t.status === "pending_residency").length;

  const dataCollectionScore = useMemo(() => {
    const totalWeight = DATA_COLLECTION_ITEMS.reduce((sum, item) => {
      const weight = item.priority === "high" ? 3 : item.priority === "medium" ? 2 : 1;
      return sum + weight;
    }, 0);
    const weightedScore = DATA_COLLECTION_ITEMS.reduce((sum, item) => {
      const weight = item.priority === "high" ? 3 : item.priority === "medium" ? 2 : 1;
      return sum + (item.coverage / 100) * weight;
    }, 0);
    return Math.round((weightedScore / totalWeight) * 100);
  }, []);

  const complianceReadinessScore = useMemo(() => {
    const templateReadiness = (JURISDICTIONS.filter(j => j.templateStatus === "ready").length / JURISDICTIONS.length) * 100;
    const userDataReadiness = (readyReports / SEED_TRANSACTIONS.length) * 100;
    return Math.round((templateReadiness + userDataReadiness + dataCollectionScore) / 3);
  }, [readyReports, dataCollectionScore]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4" data-testid="header-carf-reporting">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="title-carf-reporting">
            CARF/DAC8 Tax Reporting
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="description-carf-reporting">
            EU Crypto-Asset Reporting Framework compliance and tax authority submissions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Card className={`px-4 py-2 ${deadlineUrgency === "critical" ? "border-red-500 bg-red-50 dark:bg-red-950/20" : deadlineUrgency === "warning" ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20" : ""}`} data-testid="deadline-countdown">
            <div className="flex items-center gap-3">
              <Calendar className={`h-5 w-5 ${deadlineUrgency === "critical" ? "text-red-600" : deadlineUrgency === "warning" ? "text-yellow-600" : "text-muted-foreground"}`} />
              <div>
                <p className="text-xs text-muted-foreground">CARF Effective Date</p>
                <p className={`text-lg font-bold ${deadlineUrgency === "critical" ? "text-red-600" : deadlineUrgency === "warning" ? "text-yellow-600" : ""}`} data-testid="days-until-deadline">
                  {daysUntilDeadline > 0 ? `${daysUntilDeadline} days` : "Effective Now"}
                </p>
              </div>
            </div>
          </Card>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32" data-testid="select-reporting-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2026">2026</SelectItem>
              <SelectItem value="2024">2024</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <Card data-testid="stat-total-users">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reportable Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-total-users">
              {totalUsers.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all jurisdictions</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-transactions">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reportable Transactions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-transactions">
              {totalTransactions.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{selectedYear} tax year</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-jurisdictions">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jurisdictions Covered</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-jurisdictions">
              {jurisdictionsCount}
            </div>
            <p className="text-xs text-muted-foreground">EU member states</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-volume">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="value-volume">
              {formatCurrency(totalVolume)}
            </div>
            <p className="text-xs text-muted-foreground">Reportable proceeds</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-readiness-score">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Readiness</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${complianceReadinessScore >= 80 ? "text-green-600" : complianceReadinessScore >= 60 ? "text-yellow-600" : "text-red-600"}`} data-testid="value-readiness-score">
              {complianceReadinessScore}%
            </div>
            <Progress value={complianceReadinessScore} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList data-testid="tabs-carf">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions" data-testid="tab-transactions">User Transactions</TabsTrigger>
          <TabsTrigger value="jurisdictions" data-testid="tab-jurisdictions">Jurisdictions</TabsTrigger>
          <TabsTrigger value="data-collection" data-testid="tab-data-collection">Data Collection</TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">Submission Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  CARF Requirements Overview
                </CardTitle>
                <CardDescription>
                  Key obligations under the Crypto-Asset Reporting Framework
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {CARF_REQUIREMENTS.map((req, index) => (
                    <div key={index} className="flex gap-3" data-testid={`requirement-${index}`}>
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-medium text-primary">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{req.title}</p>
                        <p className="text-xs text-muted-foreground">{req.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Report Generation Status
                </CardTitle>
                <CardDescription>
                  Current status of user report preparation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-md bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900" data-testid="reports-ready">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-700 dark:text-green-400">Ready for Submission</span>
                    </div>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-400">{readyReports}</p>
                  </div>
                  <div className="p-4 rounded-md bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900" data-testid="reports-pending">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Pending Data</span>
                    </div>
                    <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">{pendingReports}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span>Overall Progress</span>
                    <span className="font-medium">{Math.round((readyReports / SEED_TRANSACTIONS.length) * 100)}%</span>
                  </div>
                  <Progress value={(readyReports / SEED_TRANSACTIONS.length) * 100} className="h-2" />
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" data-testid="button-generate-reports">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Generate Reports
                  </Button>
                  <Button variant="outline" data-testid="button-export-all">
                    <Download className="h-4 w-4 mr-2" />
                    Export All
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>DAC8 Directive Alignment</CardTitle>
              <CardDescription>
                European Union Administrative Cooperation Directive (8th Amendment) for crypto-asset reporting
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-md border">
                  <h4 className="font-medium mb-2">Scope</h4>
                  <p className="text-sm text-muted-foreground">Applies to crypto-asset service providers (CASPs) operating in or serving EU residents</p>
                </div>
                <div className="p-4 rounded-md border">
                  <h4 className="font-medium mb-2">Reporting Threshold</h4>
                  <p className="text-sm text-muted-foreground">All transactions must be reported regardless of value; no de minimis threshold</p>
                </div>
                <div className="p-4 rounded-md border">
                  <h4 className="font-medium mb-2">Exchange of Information</h4>
                  <p className="text-sm text-muted-foreground">Automatic exchange between EU tax authorities using CRS-like framework</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Transaction Aggregation
              </CardTitle>
              <CardDescription>
                Aggregated transaction data per user for {selectedYear} reporting period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>TIN</TableHead>
                    <TableHead className="text-right">Total Proceeds</TableHead>
                    <TableHead className="text-right">Cost Basis</TableHead>
                    <TableHead className="text-right">Transactions</TableHead>
                    <TableHead>Assets</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SEED_TRANSACTIONS.map((tx) => (
                    <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                      <TableCell className="font-medium">{tx.userId}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{tx.userCountry}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {tx.userTIN || <span className="text-muted-foreground">Not provided</span>}
                      </TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(tx.totalProceeds)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(tx.totalCostBasis)}</TableCell>
                      <TableCell className="text-right">{tx.transactionCount}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {tx.assetTypes.map((asset) => (
                            <Badge key={asset} variant="secondary" className="text-xs">{asset}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={tx.status} />
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" data-testid={`button-view-${tx.id}`}>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jurisdictions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Cross-Jurisdictional Reporting Matrix
              </CardTitle>
              <CardDescription>
                Reporting requirements and status by EU member state
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jurisdiction</TableHead>
                    <TableHead className="text-right">Users</TableHead>
                    <TableHead className="text-right">Transactions</TableHead>
                    <TableHead className="text-right">Volume</TableHead>
                    <TableHead>Template Status</TableHead>
                    <TableHead>Submission Deadline</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {JURISDICTIONS.map((jurisdiction) => (
                    <TableRow key={jurisdiction.code} data-testid={`row-jurisdiction-${jurisdiction.code}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono">{jurisdiction.code}</Badge>
                          <span className="font-medium">{jurisdiction.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{jurisdiction.usersCount.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{jurisdiction.transactionsCount.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(jurisdiction.totalVolume)}</TableCell>
                      <TableCell>
                        <TemplateStatusBadge status={jurisdiction.templateStatus} />
                      </TableCell>
                      <TableCell>{format(new Date(jurisdiction.submissionDeadline), "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" disabled={jurisdiction.templateStatus !== "ready"} data-testid={`button-generate-${jurisdiction.code}`}>
                          <Download className="h-4 w-4 mr-1" />
                          Generate
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data-collection" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Checkbox className="h-5 w-5" />
                Data Collection Status Checklist
              </CardTitle>
              <CardDescription>
                Required data points for CARF/DAC8 compliance (Overall: {dataCollectionScore}%)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Data Element</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Coverage</TableHead>
                    <TableHead>Priority</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {DATA_COLLECTION_ITEMS.map((item) => (
                    <TableRow key={item.id} data-testid={`row-data-item-${item.id}`}>
                      <TableCell className="text-muted-foreground">{item.category}</TableCell>
                      <TableCell className="font-medium">{item.item}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <DataStatusIcon status={item.status} />
                          <span className="text-sm capitalize">{item.status}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-24">
                          <Progress value={item.coverage} className="h-2 flex-1" />
                          <span className="text-sm font-medium w-10">{item.coverage}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.priority === "high" ? "destructive" : item.priority === "medium" ? "default" : "secondary"}>
                          {item.priority}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Submission Templates by Country
              </CardTitle>
              <CardDescription>
                Pre-configured report templates for each EU member state tax authority
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {JURISDICTIONS.map((jurisdiction) => (
                  <div key={jurisdiction.code} className="p-4 rounded-md border" data-testid={`template-${jurisdiction.code}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono">{jurisdiction.code}</Badge>
                        <span className="font-medium">{jurisdiction.name}</span>
                      </div>
                      <TemplateStatusBadge status={jurisdiction.templateStatus} />
                    </div>
                    <div className="space-y-2 text-sm text-muted-foreground mb-4">
                      <div className="flex justify-between">
                        <span>Users:</span>
                        <span className="font-medium text-foreground">{jurisdiction.usersCount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Deadline:</span>
                        <span className="font-medium text-foreground">{format(new Date(jurisdiction.submissionDeadline), "MMM d, yyyy")}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1" disabled={jurisdiction.templateStatus !== "ready"} data-testid={`button-download-template-${jurisdiction.code}`}>
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                      <Button size="sm" className="flex-1" disabled={jurisdiction.templateStatus !== "ready"} data-testid={`button-submit-${jurisdiction.code}`}>
                        Submit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
