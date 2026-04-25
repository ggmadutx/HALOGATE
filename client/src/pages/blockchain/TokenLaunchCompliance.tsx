import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Rocket,
  CheckCircle,
  Clock,
  XCircle,
  Globe,
  Shield,
  Coins,
  Scale,
  Eye,
  FileText,
  ExternalLink,
  AlertTriangle,
  ArrowRight,
  ArrowLeftRight,
  Gavel,
  BookOpen,
  Download,
  CircleDot,
  Info,
} from "lucide-react";

type SECTaxonomy = "security" | "commodity" | "utility" | "payment" | "hybrid" | "under_review";
type CFTCDesignation = "commodity" | "exempt" | "not_applicable" | "under_review";
type HoweyResult = "pass" | "fail" | "inconclusive";
type MiCACategory =
  | "e_money_token"
  | "asset_referenced_token"
  | "utility_token"
  | "other_crypto_asset";

interface TokenLaunch {
  id: number;
  token_name: string;
  token_symbol: string;
  chain: string;
  launch_type: string;
  jurisdiction: string;
  regulatory_status: "approved" | "pending_review" | "rejected";
  securities_classification: string;
  kyc_required: boolean;
  sec_taxonomy: SECTaxonomy;
  cftc_designation: CFTCDesignation;
  howey_test_result: HoweyResult;
  sec_registration_status: string;
  mica_category: MiCACategory;
  cross_framework_notes: string;
}

interface TokenLaunchStats {
  total_launches: number;
  approved: number;
  pending: number;
  rejected: number;
}

interface SECCategory {
  id: string;
  label: string;
  description: string;
  legal_basis: string;
  registration_paths: string[];
  reporting: string;
  count: number;
}

interface MiCACategory_Info {
  id: string;
  label: string;
  description: string;
  article: string;
  requirements: string;
  supervisor: string;
}

interface CrossFrameworkMapping {
  sec_category: string;
  primary_mica: string;
  secondary_mica: string | null;
  joint_jurisdiction: boolean;
  notes: string;
  conflicts: string;
  resolution: string;
}

interface JointRuleProvision {
  id: string;
  title: string;
  description: string;
  status: string;
}

interface MappingData {
  sec_categories: SECCategory[];
  mica_categories: MiCACategory_Info[];
  cross_framework_mappings: CrossFrameworkMapping[];
  cftc_joint_rules: {
    release: string;
    effective_date: string;
    key_provisions: JointRuleProvision[];
  };
}

const statusColors = {
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200",
  pending_review:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200",
};

const secTaxonomyColors: Record<SECTaxonomy, string> = {
  security: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200",
  commodity:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200",
  utility: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200",
  payment: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200",
  hybrid:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200",
  under_review:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200",
};

const secTaxonomyLabels: Record<SECTaxonomy, string> = {
  security: "Security",
  commodity: "Commodity",
  utility: "Utility",
  payment: "Payment",
  hybrid: "Hybrid",
  under_review: "Under Review",
};

const howeyLabels: Record<HoweyResult, { label: string; color: string; icon: typeof CheckCircle }> =
  {
    pass: { label: "Passes Howey", color: "text-red-600 dark:text-red-400", icon: AlertTriangle },
    fail: { label: "Fails Howey", color: "text-green-600 dark:text-green-400", icon: CheckCircle },
    inconclusive: {
      label: "Inconclusive",
      color: "text-yellow-600 dark:text-yellow-400",
      icon: Clock,
    },
  };

const micaLabels: Record<MiCACategory, string> = {
  e_money_token: "E-Money Token",
  asset_referenced_token: "Asset-Referenced Token",
  utility_token: "Utility Token",
  other_crypto_asset: "Other Crypto-Asset",
};

export function TokenLaunchTab() {
  const [selectedLaunch, setSelectedLaunch] = useState<TokenLaunch | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [secFilter, setSecFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<{
    launches: TokenLaunch[];
    stats: TokenLaunchStats;
  }>({
    queryKey: ["/api/token-launch"],
  });

  const launches = data?.launches || [];
  const stats = data?.stats;
  const filteredLaunches =
    secFilter === "all" ? launches : launches.filter((l) => l.sec_taxonomy === secFilter);

  const secCounts = launches.reduce(
    (acc, l) => {
      acc[l.sec_taxonomy] = (acc[l.sec_taxonomy] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-launches">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Launches</CardTitle>{" "}
            <Rocket className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-total-launches">
                {stats?.total_launches}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-approved">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-green-600" data-testid="text-approved-count">
                {stats?.approved}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>{" "}
            <Clock className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-yellow-600" data-testid="text-pending-count">
                {stats?.pending}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-rejected">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>{" "}
            <XCircle className="h-4 w-4 text-red-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-red-600" data-testid="text-rejected-count">
                {stats?.rejected}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-sec-taxonomy-breakdown">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <CardTitle className="text-base flex items-center gap-2">
            {" "}
            <Gavel className="h-4 w-4" /> SEC 5-Category Taxonomy Breakdown
          </CardTitle>{" "}
          <CardDescription>Classification per SEC Release 33-11412 /</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="flex flex-wrap gap-2">
            {" "}
            {(["security", "commodity", "utility", "payment", "hybrid"] as SECTaxonomy[]).map(
              (cat) => (
                <Button
                  key={cat}
                  variant={secFilter === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSecFilter(secFilter === cat ? "all" : cat)}
                  data-testid={`button-filter-sec-${cat}`}
                >
                  {" "}
                  <Badge variant="outline" className={`${secTaxonomyColors[cat]} mr-2`}>
                    {" "}
                    {secCounts[cat] || 0}
                  </Badge>{" "}
                  {secTaxonomyLabels[cat]}
                </Button>
              ),
            )}
            {secFilter !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSecFilter("all")}
                data-testid="button-clear-sec-filter"
              >
                {" "}
                Clear Filter
              </Button>
            )}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-launches-table">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Shield className="h-5 w-5" /> Token Launch Registry
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Token</TableHead> <TableHead>Chain</TableHead>{" "}
                <TableHead>Jurisdiction</TableHead> <TableHead>SEC Taxonomy</TableHead>{" "}
                <TableHead>Howey Test</TableHead> <TableHead>MiCA Category</TableHead>{" "}
                <TableHead>Status</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {" "}
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredLaunches.length === 0 ? (
                <TableRow>
                  {" "}
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {" "}
                    {secFilter !== "all"
                      ? `No ${secTaxonomyLabels[secFilter as SECTaxonomy]} tokens found`
                      : "No token launches found"}
                  </TableCell>{" "}
                </TableRow>
              ) : (
                filteredLaunches.map((launch) => {
                  const howey = howeyLabels[launch.howey_test_result];
                  const HoweyIcon = howey.icon;
                  return (
                    <TableRow key={launch.id} data-testid={`row-launch-${launch.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Coins className="h-4 w-4 text-muted-foreground" />{" "}
                          <div>
                            {" "}
                            <p className="font-medium" data-testid={`text-token-name-${launch.id}`}>
                              {launch.token_name}
                            </p>{" "}
                            <p className="text-xs text-muted-foreground">
                              {launch.token_symbol}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-chain-${launch.id}`}>{launch.chain}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <Globe className="h-3 w-3 text-muted-foreground" />{" "}
                          <span data-testid={`text-jurisdiction-${launch.id}`}>
                            {launch.jurisdiction}
                          </span>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={secTaxonomyColors[launch.sec_taxonomy]}
                          data-testid={`badge-sec-${launch.id}`}
                        >
                          {" "}
                          {secTaxonomyLabels[launch.sec_taxonomy]}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div
                          className={`flex items-center gap-1 text-xs font-medium ${howey.color}`}
                        >
                          {" "}
                          <HoweyIcon className="h-3 w-3" />{" "}
                          <span data-testid={`text-howey-${launch.id}`}>{howey.label}</span>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <span className="text-xs" data-testid={`text-mica-${launch.id}`}>
                          {micaLabels[launch.mica_category]}
                        </span>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={statusColors[launch.regulatory_status]}
                          data-testid={`badge-status-${launch.id}`}
                        >
                          {" "}
                          {launch.regulatory_status.replace("_", " ")}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedLaunch(launch);
                            setIsDetailsOpen(true);
                          }}
                          data-testid={`button-view-launch-${launch.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4 mr-1" /> Analyze
                        </Button>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  );
                })
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        {" "}
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Coins className="h-5 w-5" /> {selectedLaunch?.token_name || "Token Details"}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              SEC/CFTC Classification & Cross-Framework Analysis
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedLaunch && (
            <div className="space-y-5">
              {" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-xs text-muted-foreground">Token Symbol</span>{" "}
                  <p className="font-mono font-medium">{selectedLaunch.token_symbol}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-xs text-muted-foreground">Chain</span>{" "}
                  <p className="font-medium">{selectedLaunch.chain}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-xs text-muted-foreground">Launch Type</span>{" "}
                  <p className="font-medium capitalize">{selectedLaunch.launch_type}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-xs text-muted-foreground">Jurisdiction</span>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Globe className="h-3 w-3 text-muted-foreground" />{" "}
                    <span className="font-medium">{selectedLaunch.jurisdiction}</span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="font-medium flex items-center gap-2">
                  {" "}
                  <Gavel className="h-4 w-4" /> SEC / CFTC Classification
                </h4>{" "}
                <div className="grid grid-cols-2 gap-3">
                  {" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-xs text-muted-foreground">
                      SEC Taxonomy (33-11412)
                    </span>{" "}
                    <div className="mt-1">
                      {" "}
                      <Badge
                        variant="outline"
                        className={secTaxonomyColors[selectedLaunch.sec_taxonomy]}
                      >
                        {" "}
                        {secTaxonomyLabels[selectedLaunch.sec_taxonomy]}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-xs text-muted-foreground">Howey Test Result</span>{" "}
                    <div className="mt-1">
                      {" "}
                      {(() => {
                        const h = howeyLabels[selectedLaunch.howey_test_result];
                        const HIcon = h.icon;
                        return (
                          <div className={`flex items-center gap-1 font-medium ${h.color}`}>
                            {" "}
                            <HIcon className="h-4 w-4" /> {h.label}
                          </div>
                        );
                      })()}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-xs text-muted-foreground">CFTC Designation</span>{" "}
                    <p className="mt-1 font-medium capitalize">
                      {selectedLaunch.cftc_designation.replace(/_/g, " ")}
                    </p>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-xs text-muted-foreground">SEC Registration</span>{" "}
                    <p className="mt-1 font-medium capitalize">
                      {selectedLaunch.sec_registration_status.replace(/_/g, " ")}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="font-medium flex items-center gap-2">
                  {" "}
                  <ArrowLeftRight className="h-4 w-4" /> Cross-Framework Mapping
                </h4>{" "}
                <div className="p-3 rounded-md border border-dashed">
                  {" "}
                  <div className="flex items-center justify-between mb-2">
                    {" "}
                    <div className="text-center flex-1">
                      {" "}
                      <span className="text-xs text-muted-foreground block">SEC (US)</span>{" "}
                      <Badge
                        variant="outline"
                        className={secTaxonomyColors[selectedLaunch.sec_taxonomy]}
                      >
                        {" "}
                        {secTaxonomyLabels[selectedLaunch.sec_taxonomy]}
                      </Badge>{" "}
                    </div>{" "}
                    <ArrowLeftRight className="h-4 w-4 text-muted-foreground mx-3" />{" "}
                    <div className="text-center flex-1">
                      {" "}
                      <span className="text-xs text-muted-foreground block">MiCA (EU)</span>{" "}
                      <Badge variant="outline">
                        {" "}
                        {micaLabels[selectedLaunch.mica_category]}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-muted/50">
                  {" "}
                  <span className="text-xs text-muted-foreground">
                    Cross-Framework Analysis
                  </span>{" "}
                  <p className="text-sm mt-1">{selectedLaunch.cross_framework_notes}</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="font-medium">Compliance Status</h4>{" "}
                <div className="grid grid-cols-2 gap-3">
                  {" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-xs text-muted-foreground">Regulatory Status</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <Badge
                        variant="outline"
                        className={statusColors[selectedLaunch.regulatory_status]}
                      >
                        {" "}
                        {selectedLaunch.regulatory_status.replace("_", " ")}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-xs text-muted-foreground">KYC Requirement</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <Badge variant={selectedLaunch.kyc_required ? "default" : "secondary"}>
                        {" "}
                        {selectedLaunch.kyc_required ? "Required" : "Optional"}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex gap-2 pt-4 border-t">
                {" "}
                <Button
                  className="flex-1"
                  data-testid="button-edit-launch"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {" "}
                  <FileText className="h-4 w-4 mr-2" />{" "}
                  {isEditing ? "Cancel Edit" : "Edit Classification"}
                </Button>{" "}
                <Button
                  variant="outline"
                  data-testid="button-export-analysis"
                  onClick={() => {
                    const report = {
                      token: selectedLaunch.token_name,
                      symbol: selectedLaunch.token_symbol,
                      sec_taxonomy: secTaxonomyLabels[selectedLaunch.sec_taxonomy],
                      howey_test: howeyLabels[selectedLaunch.howey_test_result].label,
                      cftc_designation: selectedLaunch.cftc_designation,
                      sec_registration: selectedLaunch.sec_registration_status,
                      mica_category: micaLabels[selectedLaunch.mica_category],
                      cross_framework_analysis: selectedLaunch.cross_framework_notes,
                      generated: new Date().toISOString(),
                      legal_basis: "SEC Release 33-11412 / CFTC Joint Framework",
                    };
                    const blob = new Blob([JSON.stringify(report, null, 2)], {
                      type: "application/json",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${selectedLaunch.token_symbol}_sec_analysis.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Export Analysis
                </Button>{" "}
              </div>{" "}
              {isEditing && selectedLaunch && (
                <div className="space-y-3 pt-4 border-t">
                  {" "}
                  <div className="space-y-1">
                    {" "}
                    <Label className="text-sm">Token Name</Label>{" "}
                    <Input
                      defaultValue={selectedLaunch.token_name}
                      data-testid="input-edit-launch-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-1">
                    {" "}
                    <Label className="text-sm">SEC Taxonomy Classification</Label>{" "}
                    <Select defaultValue={selectedLaunch.sec_taxonomy}>
                      {" "}
                      <SelectTrigger data-testid="select-sec-taxonomy">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="security">Security Token</SelectItem>{" "}
                        <SelectItem value="commodity">Commodity Token</SelectItem>{" "}
                        <SelectItem value="utility">Utility Token</SelectItem>{" "}
                        <SelectItem value="payment">Payment Token</SelectItem>{" "}
                        <SelectItem value="hybrid">Hybrid / Dual-Nature</SelectItem>{" "}
                        <SelectItem value="under_review">Under Review</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div className="space-y-1">
                    {" "}
                    <Label className="text-sm">MiCA Category</Label>{" "}
                    <Select defaultValue={selectedLaunch.mica_category}>
                      {" "}
                      <SelectTrigger data-testid="select-mica-category">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="e_money_token">E-Money Token (EMT)</SelectItem>{" "}
                        <SelectItem value="asset_referenced_token">
                          Asset-Referenced Token (ART)
                        </SelectItem>{" "}
                        <SelectItem value="utility_token">Utility Token</SelectItem>{" "}
                        <SelectItem value="other_crypto_asset">Other Crypto-Asset</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <Button
                    className="w-full"
                    onClick={() => {
                      setIsEditing(false);
                      toast({
                        title: "Classification Updated",
                        description: `${selectedLaunch.token_name}SEC/MiCA classification saved`,
                      });
                    }}
                    data-testid="button-save-launch"
                  >
                    Save Classification
                  </Button>{" "}
                </div>
              )}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export function BlockchainMaturityAssessment() {
  const { toast } = useToast();
  const [editingEvidence, setEditingEvidence] = useState<string | null>(null);
  const [evidenceText, setEvidenceText] = useState("");

  type MaturityStatus = "mature" | "expected_to_mature" | "non_mature";

  interface MaturityCriterion {
    id: string;
    category: string;
    criterion: string;
    description: string;
    met: boolean;
    weight: number;
    evidence: string;
  }

  const defaultCriteria: MaturityCriterion[] = [
    {
      id: "gov_1",
      category: "Decentralized Governance",
      criterion: "No single entity controls >20% governance power",
      description: "Governance token distribution is sufficiently decentralized",
      met: false,
      weight: 20,
      evidence: "",
    },
    {
      id: "gov_2",
      category: "Decentralized Governance",
      criterion: "On-chain governance mechanism operational",
      description: "Token holders can propose and vote on protocol changes",
      met: false,
      weight: 15,
      evidence: "",
    },
    {
      id: "gov_3",
      category: "Decentralized Governance",
      criterion: "Governance participation rate >5%",
      description: "Active governance engagement from token holder community",
      met: false,
      weight: 10,
      evidence: "",
    },
    {
      id: "net_1",
      category: "Network Decentralization",
      criterion: "No single entity operates >33% of validators/nodes",
      description: "Network consensus is not controlled by a single party",
      met: false,
      weight: 20,
      evidence: "",
    },
    {
      id: "net_2",
      category: "Network Decentralization",
      criterion: "Transparent and permissionless consensus",
      description: "Anyone can participate in block production or validation",
      met: false,
      weight: 15,
      evidence: "",
    },
    {
      id: "fn_1",
      category: "Functional Maturity",
      criterion: "Network operational >12 months",
      description: "The blockchain has been running continuously for at least one year",
      met: false,
      weight: 10,
      evidence: "",
    },
    {
      id: "fn_2",
      category: "Functional Maturity",
      criterion: "Primary use is not investment/speculation",
      description: "The token has demonstrable utility beyond price appreciation",
      met: false,
      weight: 10,
      evidence: "",
    },
  ];

  const { data, isLoading, isError } = useQuery<{
    criteria: MaturityCriterion[];
    overallStatus: MaturityStatus;
    score: number;
    exemptionPath: string;
  }>({
    queryKey: ["/api/token-launch/maturity-assessment"],
  });

  const [localCriteria, setLocalCriteria] = useState<MaturityCriterion[] | null>(null);

  const criteria = localCriteria || data?.criteria || defaultCriteria;

  const toggleCriterion = (id: string) => {
    const updated = criteria.map((c) => (c.id === id ? { ...c, met: !c.met } : c));
    setLocalCriteria(updated);
    const toggled = updated.find((c) => c.id === id);
    toast({
      title: toggled?.met ? "Criterion Met" : "Criterion Unmet",
      description: toggled?.criterion || "",
    });
  };

  const saveEvidence = (id: string) => {
    const updated = criteria.map((c) => (c.id === id ? { ...c, evidence: evidenceText } : c));
    setLocalCriteria(updated);
    setEditingEvidence(null);
    setEvidenceText("");
    toast({
      title: "Evidence Saved",
      description: "Supporting evidence has been recorded for this criterion",
    });
  };

  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
  const metWeight = criteria.filter((c) => c.met).reduce((sum, c) => sum + c.weight, 0);
  const score = totalWeight > 0 ? Math.round((metWeight / totalWeight) * 100) : data?.score || 0;
  const overallStatus: MaturityStatus =
    score >= 80 ? "mature" : score >= 40 ? "expected_to_mature" : "non_mature";

  const statusLabels: Record<
    MaturityStatus,
    { label: string; color: string; bg: string; description: string }
  > = {
    mature: {
      label: "Mature Blockchain",
      color: "text-green-700 dark:text-green-400",
      bg: "bg-green-500/10 border-green-500/20",
      description: "Fully decentralized — treated as digital commodity under CFTC jurisdiction",
    },
    expected_to_mature: {
      label: "Expected to Mature",
      color: "text-yellow-700 dark:text-yellow-400",
      bg: "bg-yellow-500/10 border-yellow-500/20",
      description:
        "Transitional period — may offer under CLARITY exemption with offering statement",
    },
    non_mature: {
      label: "Non-Mature",
      color: "text-red-700 dark:text-red-400",
      bg: "bg-red-500/10 border-red-500/20",
      description: "Under SEC jurisdiction — full securities registration or exemption required",
    },
  };

  const currentStatus = statusLabels[overallStatus];
  const categories = [...new Set(criteria.map((c) => c.category))];

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-lg border bg-gradient-to-r from-green-500/5 to-transparent border-green-500/20">
        <div className="flex items-start gap-3">
          <Scale className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">CLARITY Act — Blockchain Maturity Classification</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              H.R. 3633 classifies blockchains as mature, expected-to-mature, or non-mature. Mature
              blockchains with decentralized governance are regulated as digital commodities under
              CFTC. Non-mature blockchains remain under SEC jurisdiction as potential securities.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card
          className={`border-2 ${overallStatus === "mature" ? "border-green-500/30" : "border-transparent"}`}
          data-testid="card-maturity-mature"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" /> Mature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Fully decentralized governance, CFTC digital commodity classification
            </p>
          </CardContent>
        </Card>
        <Card
          className={`border-2 ${overallStatus === "expected_to_mature" ? "border-yellow-500/30" : "border-transparent"}`}
          data-testid="card-maturity-expected"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-600" /> Expected to Mature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Transitional — offering exemption available with $75M cap
            </p>
          </CardContent>
        </Card>
        <Card
          className={`border-2 ${overallStatus === "non_mature" ? "border-red-500/30" : "border-transparent"}`}
          data-testid="card-maturity-non-mature"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" /> Non-Mature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              SEC securities jurisdiction, full registration required
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5" /> Maturity Assessment Score
              </CardTitle>
              <CardDescription>
                Evaluate decentralization criteria per CLARITY Act maturity framework
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold" data-testid="text-maturity-score">
                {score}%
              </div>
              <Badge
                variant="outline"
                className={`${currentStatus.bg} ${currentStatus.color}`}
                data-testid="badge-maturity-status"
              >
                {currentStatus.label}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={score} className="h-3 mb-6" />
          <div className="space-y-6">
            {categories.map((category) => (
              <div key={category}>
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                  {category === "Decentralized Governance" && (
                    <Shield className="h-4 w-4 text-blue-600" />
                  )}
                  {category === "Network Decentralization" && (
                    <Globe className="h-4 w-4 text-purple-600" />
                  )}
                  {category === "Functional Maturity" && (
                    <Rocket className="h-4 w-4 text-orange-600" />
                  )}
                  {category}
                </h4>
                <div className="space-y-2">
                  {criteria
                    .filter((c) => c.category === category)
                    .map((criterion) => (
                      <div
                        key={criterion.id}
                        className={`flex items-start gap-3 p-3 rounded-md border transition-colors ${criterion.met ? "bg-green-500/5 border-green-500/20" : "bg-card hover:bg-muted/50"}`}
                        data-testid={`criterion-${criterion.id}`}
                      >
                        <button
                          onClick={() => toggleCriterion(criterion.id)}
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 cursor-pointer transition-colors ${criterion.met ? "bg-green-500 border-green-500" : "border-muted-foreground/30 hover:border-green-400"}`}
                          data-testid={`toggle-criterion-${criterion.id}`}
                        >
                          {criterion.met && <CheckCircle className="h-3 w-3 text-white" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-sm font-medium cursor-pointer"
                            onClick={() => toggleCriterion(criterion.id)}
                          >
                            {criterion.criterion}
                          </p>
                          <p className="text-xs text-muted-foreground">{criterion.description}</p>
                          {criterion.evidence && (
                            <p className="text-xs text-green-600 dark:text-green-400 mt-1 italic">
                              Evidence: {criterion.evidence}
                            </p>
                          )}
                          {editingEvidence === criterion.id ? (
                            <div className="flex gap-2 mt-2">
                              <Input
                                className="h-7 text-xs"
                                placeholder="Describe supporting evidence..."
                                value={evidenceText}
                                onChange={(e) => setEvidenceText(e.target.value)}
                                data-testid={`input-evidence-${criterion.id}`}
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => saveEvidence(criterion.id)}
                                data-testid={`button-save-evidence-${criterion.id}`}
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => {
                                  setEditingEvidence(null);
                                  setEvidenceText("");
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 text-xs mt-1 px-2"
                              onClick={() => {
                                setEditingEvidence(criterion.id);
                                setEvidenceText(criterion.evidence);
                              }}
                              data-testid={`button-add-evidence-${criterion.id}`}
                            >
                              {criterion.evidence ? "Edit evidence" : "+ Add evidence"}
                            </Button>
                          )}
                        </div>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {criterion.weight}pts
                        </Badge>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <ArrowRight className="h-4 w-4" /> Exemption Path Based on Maturity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`p-4 rounded-lg border ${currentStatus.bg}`}>
            <div className="flex items-start gap-3">
              {overallStatus === "mature" && (
                <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
              )}
              {overallStatus === "expected_to_mature" && (
                <Clock className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
              )}
              {overallStatus === "non_mature" && (
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`text-sm font-medium ${currentStatus.color}`}>
                  {currentStatus.label}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{currentStatus.description}</p>
                {overallStatus === "expected_to_mature" && (
                  <div className="mt-3 space-y-1.5">
                    <p className="text-xs font-medium">Available Exemptions:</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="text-xs">
                        CLARITY Offering Exemption ($75M cap)
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Regulation A+ ($75M max)
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        Regulation D (Accredited Investors)
                      </Badge>
                    </div>
                  </div>
                )}
                {overallStatus === "non_mature" && (
                  <div className="mt-3 space-y-1.5">
                    <p className="text-xs font-medium">Required Actions:</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="text-xs">
                        SEC Registration (Form S-1)
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        OR Regulation D Exemption
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        OR Regulation A+ Filing
                      </Badge>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function CrossFrameworkMappingView() {
  const { toast } = useToast();
  const [selectedMapping, setSelectedMapping] = useState<CrossFrameworkMapping | null>(null);
  const [expandedProvision, setExpandedProvision] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery<MappingData>({
    queryKey: ["/api/sec-mica-mapping"],
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {" "}
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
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

  if (!data) return null;

  const secCatMap = Object.fromEntries(data.sec_categories.map((c) => [c.id, c]));
  const micaCatMap = Object.fromEntries(data.mica_categories.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      {" "}
      <Card data-testid="card-joint-rules">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Gavel className="h-5 w-5" /> SEC/CFTC Joint Framework
          </CardTitle>{" "}
          <CardDescription>
            {" "}
            {data.cftc_joint_rules.release} — Effective {data.cftc_joint_rules.effective_date}
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-3">
          {" "}
          {data.cftc_joint_rules.key_provisions.map((provision) => (
            <div
              key={provision.id}
              className="p-3 rounded-md border cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() =>
                setExpandedProvision(expandedProvision === provision.id ? null : provision.id)
              }
              data-testid={`provision-${provision.id}`}
            >
              {" "}
              <div className="flex items-start justify-between gap-3">
                {" "}
                <div className="flex items-start gap-2 flex-1">
                  {" "}
                  <CircleDot
                    className={`h-4 w-4 mt-0.5 shrink-0 ${provision.status === "effective" ? "text-green-500" : "text-yellow-500"}`}
                  />{" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <p className="font-medium text-sm">{provision.title}</p>{" "}
                    {expandedProvision === provision.id && (
                      <p className="text-sm text-muted-foreground mt-2">{provision.description}</p>
                    )}
                  </div>{" "}
                </div>{" "}
                <Badge
                  variant={provision.status === "effective" ? "default" : "secondary"}
                  className="shrink-0"
                >
                  {" "}
                  {provision.status === "effective" ? "Effective" : "Proposed"}
                </Badge>{" "}
              </div>{" "}
            </div>
          ))}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-sec-taxonomy">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Scale className="h-5 w-5" /> SEC 5-Category Digital Asset Taxonomy
          </CardTitle>{" "}
          <CardDescription>
            Mandatory issuer self-classification under Release 33-11412
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            {data.sec_categories.map((cat) => {
              const mapping = data.cross_framework_mappings.find((m) => m.sec_category === cat.id);
              return (
                <Card
                  key={cat.id}
                  className="border-l-4"
                  style={{
                    borderLeftColor:
                      cat.id === "security"
                        ? "#ef4444"
                        : cat.id === "commodity"
                          ? "#f59e0b"
                          : cat.id === "utility"
                            ? "#22c55e"
                            : cat.id === "payment"
                              ? "#3b82f6"
                              : "#a855f7",
                  }}
                  data-testid={`card-sec-category-${cat.id}`}
                >
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <CardTitle className="text-sm">{cat.label}</CardTitle>{" "}
                      <Badge variant="outline">{cat.count} tokens</Badge>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-3">
                    {" "}
                    <p className="text-xs text-muted-foreground">{cat.description}</p>{" "}
                    <div className="space-y-1.5">
                      {" "}
                      <div className="flex items-start gap-1.5">
                        {" "}
                        <BookOpen className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />{" "}
                        <span className="text-xs text-muted-foreground">
                          {cat.legal_basis}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    {mapping && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => setSelectedMapping(mapping)}
                        data-testid={`button-view-mapping-${cat.id}`}
                      >
                        {" "}
                        <ArrowLeftRight className="h-3 w-3 mr-1" /> View MiCA Mapping
                      </Button>
                    )}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-mica-categories">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Globe className="h-5 w-5" /> MiCA Asset Categories (EU)
          </CardTitle>{" "}
          <CardDescription>
            Markets in Crypto-Assets Regulation classification framework
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            {data.mica_categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-lg border space-y-2"
                data-testid={`card-mica-${cat.id}`}
              >
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <h4 className="font-medium text-sm">{cat.label}</h4>{" "}
                  <Badge variant="outline" className="text-xs">
                    {cat.article}
                  </Badge>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground">{cat.description}</p>{" "}
                <div className="text-xs space-y-1 pt-2 border-t">
                  {" "}
                  <div className="flex items-start gap-1.5">
                    {" "}
                    <Shield className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">{cat.requirements}</span>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-1.5">
                    {" "}
                    <Eye className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">{cat.supervisor}</span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-cross-mapping-matrix">
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center justify-between flex-wrap gap-3">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <ArrowLeftRight className="h-5 w-5" /> SEC ↔ MiCA Cross-Framework Mapping Matrix
              </CardTitle>{" "}
              <CardDescription>Jurisdiction equivalence analysis</CardDescription>{" "}
            </div>{" "}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const report = {
                  title: "SEC-MiCA Cross-Framework Mapping Report",
                  generated: new Date().toISOString(),
                  framework: data.cftc_joint_rules.release,
                  mappings: data.cross_framework_mappings.map((m) => ({
                    sec_category: secCatMap[m.sec_category]?.label,
                    primary_mica_mapping: micaCatMap[m.primary_mica]?.label,
                    secondary_mica_mapping: m.secondary_mica
                      ? micaCatMap[m.secondary_mica]?.label
                      : null,
                    joint_jurisdiction: m.joint_jurisdiction,
                    analysis: m.notes,
                    conflicts: m.conflicts,
                    resolution: m.resolution,
                  })),
                };
                const blob = new Blob([JSON.stringify(report, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "sec-mica-cross-framework-mapping.json";
                a.click();
                URL.revokeObjectURL(url);
                toast({
                  title: "Report Exported",
                  description: "SEC↔MiCA cross-framework mapping report downloaded",
                });
              }}
              data-testid="button-export-mapping-report"
            >
              {" "}
              <Download className="h-4 w-4 mr-1" /> Export Report
            </Button>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>SEC Category</TableHead> <TableHead>Primary MiCA Mapping</TableHead>{" "}
                <TableHead>Secondary MiCA</TableHead> <TableHead>Joint Jurisdiction</TableHead>{" "}
                <TableHead className="text-right">Details</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {data.cross_framework_mappings.map((mapping) => (
                <TableRow
                  key={mapping.sec_category}
                  data-testid={`row-mapping-${mapping.sec_category}`}
                >
                  {" "}
                  <TableCell>
                    {" "}
                    <Badge
                      variant="outline"
                      className={secTaxonomyColors[mapping.sec_category as SECTaxonomy]}
                    >
                      {" "}
                      {secCatMap[mapping.sec_category]?.label}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <span className="text-sm font-medium">
                      {micaCatMap[mapping.primary_mica]?.label}
                    </span>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    {mapping.secondary_mica ? (
                      <span className="text-sm text-muted-foreground">
                        {micaCatMap[mapping.secondary_mica]?.label}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    {mapping.joint_jurisdiction ? (
                      <Badge
                        variant="outline"
                        className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200"
                      >
                        {" "}
                        <AlertTriangle className="h-3 w-3 mr-1" /> Joint
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Single</Badge>
                    )}
                  </TableCell>{" "}
                  <TableCell className="text-right">
                    {" "}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedMapping(mapping)}
                      data-testid={`button-mapping-detail-${mapping.sec_category}`}
                    >
                      {" "}
                      <Info className="h-4 w-4 mr-1" /> Analyze
                    </Button>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog
        open={!!selectedMapping}
        onOpenChange={(open) => {
          if (!open) setSelectedMapping(null);
        }}
      >
        {" "}
        <DialogContent className="sm:max-w-[650px] max-h-[80vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <ArrowLeftRight className="h-5 w-5" /> Cross-Framework Mapping Detail
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {selectedMapping && secCatMap[selectedMapping.sec_category]?.label} →{" "}
              {selectedMapping && micaCatMap[selectedMapping.primary_mica]?.label}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedMapping && (
            <div className="space-y-5">
              {" "}
              <div className="flex items-center justify-between p-4 rounded-lg border border-dashed">
                {" "}
                <div className="text-center flex-1">
                  {" "}
                  <span className="text-xs text-muted-foreground block mb-1">SEC (US)</span>{" "}
                  <Badge
                    variant="outline"
                    className={secTaxonomyColors[selectedMapping.sec_category as SECTaxonomy]}
                  >
                    {" "}
                    {secCatMap[selectedMapping.sec_category]?.label}
                  </Badge>{" "}
                </div>{" "}
                <div className="flex flex-col items-center mx-4">
                  {" "}
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />{" "}
                  {selectedMapping.joint_jurisdiction && (
                    <Badge
                      variant="outline"
                      className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 mt-1 text-xs"
                    >
                      {" "}
                      Joint Jurisdiction
                    </Badge>
                  )}
                </div>{" "}
                <div className="text-center flex-1">
                  {" "}
                  <span className="text-xs text-muted-foreground block mb-1">MiCA (EU)</span>{" "}
                  <Badge variant="outline">{micaCatMap[selectedMapping.primary_mica]?.label}</Badge>{" "}
                  {selectedMapping.secondary_mica && (
                    <div className="mt-1">
                      {" "}
                      <Badge variant="secondary" className="text-xs">
                        {micaCatMap[selectedMapping.secondary_mica]?.label}
                      </Badge>{" "}
                    </div>
                  )}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <div className="p-3 rounded-md bg-muted/50">
                  {" "}
                  <span className="text-xs font-medium text-muted-foreground flex items-center gap-1 mb-1">
                    {" "}
                    <BookOpen className="h-3 w-3" /> Mapping Analysis
                  </span>{" "}
                  <p className="text-sm">{selectedMapping.notes}</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30">
                  {" "}
                  <span className="text-xs font-medium text-red-700 dark:text-red-400 flex items-center gap-1 mb-1">
                    {" "}
                    <AlertTriangle className="h-3 w-3" /> Regulatory Conflicts
                  </span>{" "}
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {selectedMapping.conflicts}
                  </p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30">
                  {" "}
                  <span className="text-xs font-medium text-green-700 dark:text-green-400 flex items-center gap-1 mb-1">
                    {" "}
                    <CheckCircle className="h-3 w-3" /> Resolution Strategy
                  </span>{" "}
                  <p className="text-sm text-green-700 dark:text-green-300">
                    {selectedMapping.resolution}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              {secCatMap[selectedMapping.sec_category] && (
                <div className="space-y-2 pt-3 border-t">
                  {" "}
                  <h4 className="text-sm font-medium">SEC Registration Paths</h4>{" "}
                  <div className="flex flex-wrap gap-1.5">
                    {" "}
                    {secCatMap[selectedMapping.sec_category].registration_paths.map((path, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {path}
                      </Badge>
                    ))}
                  </div>{" "}
                  <p className="text-xs text-muted-foreground mt-1">
                    {" "}
                    {secCatMap[selectedMapping.sec_category].reporting}
                  </p>{" "}
                </div>
              )}
              {micaCatMap[selectedMapping.primary_mica] && (
                <div className="space-y-2 pt-3 border-t">
                  {" "}
                  <h4 className="text-sm font-medium">MiCA Requirements</h4>{" "}
                  <div className="flex items-start gap-1.5">
                    {" "}
                    <Shield className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />{" "}
                    <span className="text-xs text-muted-foreground">
                      {micaCatMap[selectedMapping.primary_mica].requirements}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-1.5">
                    {" "}
                    <Eye className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />{" "}
                    <span className="text-xs text-muted-foreground">
                      Supervisor: {micaCatMap[selectedMapping.primary_mica].supervisor}
                    </span>{" "}
                  </div>{" "}
                </div>
              )}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export default function TokenLaunchCompliance() {
  const [activeTab, setActiveTab] = useState("registry");

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-token-launch">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-token-launch"
        >
          {" "}
          <Rocket className="h-8 w-8 text-primary" /> Token Launch Compliance
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-token-launch">
          SEC Release 33-11412 / CFTC Joint Digital Asset
        </p>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="registry" data-testid="tab-registry">
            {" "}
            <Shield className="h-4 w-4 mr-1" /> Token Registry
          </TabsTrigger>{" "}
          <TabsTrigger value="sec-mica-mapping" data-testid="tab-sec-mica-mapping">
            {" "}
            <ArrowLeftRight className="h-4 w-4 mr-1" /> SEC ↔ MiCA Mapping
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="registry">
          {" "}
          <TokenLaunchTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="sec-mica-mapping">
          {" "}
          <CrossFrameworkMappingView />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
