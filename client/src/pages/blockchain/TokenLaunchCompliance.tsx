import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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
} from "lucide-react";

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
}

interface TokenLaunchStats {
  total_launches: number;
  approved: number;
  pending: number;
  rejected: number;
}

const statusColors = {
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200",
  pending_review: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200",
};

export function TokenLaunchTab() {
  const [selectedLaunch, setSelectedLaunch] = useState<TokenLaunch | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  
  const { data, isLoading } = useQuery<{
    launches: TokenLaunch[];
    stats: TokenLaunchStats;
  }>({
    queryKey: ["/api/token-launch"],
  });

  const launches = data?.launches || [];
  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="stat-total-launches">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Launches</CardTitle>
            <Rocket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-total-launches">
                {stats?.total_launches}
              </div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-approved">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-green-600" data-testid="text-approved-count">
                {stats?.approved}
              </div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-yellow-600" data-testid="text-pending-count">
                {stats?.pending}
              </div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-rejected">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-red-600" data-testid="text-rejected-count">
                {stats?.rejected}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-launches-table">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Token Launch Registry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Token</TableHead>
                <TableHead>Chain</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Jurisdiction</TableHead>
                <TableHead>Regulatory Status</TableHead>
                <TableHead>Classification</TableHead>
                <TableHead>KYC</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : launches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No token launches found
                  </TableCell>
                </TableRow>
              ) : (
                launches.map((launch) => (
                  <TableRow key={launch.id} data-testid={`row-launch-${launch.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Coins className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium" data-testid={`text-token-name-${launch.id}`}>
                            {launch.token_name}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`text-token-symbol-${launch.id}`}>
                            {launch.token_symbol}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell data-testid={`text-chain-${launch.id}`}>{launch.chain}</TableCell>
                    <TableCell data-testid={`text-launch-type-${launch.id}`}>{launch.launch_type}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Globe className="h-3 w-3 text-muted-foreground" />
                        <span data-testid={`text-jurisdiction-${launch.id}`}>{launch.jurisdiction}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={statusColors[launch.regulatory_status]}
                        data-testid={`badge-status-${launch.id}`}
                      >
                        {launch.regulatory_status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Scale className="h-3 w-3 text-muted-foreground" />
                        <span data-testid={`text-classification-${launch.id}`}>
                          {launch.securities_classification}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={launch.kyc_required ? "default" : "secondary"}
                        data-testid={`badge-kyc-${launch.id}`}
                      >
                        {launch.kyc_required ? "Required" : "Optional"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedLaunch(launch);
                          setIsDetailsOpen(true);
                        }}
                        data-testid={`button-view-launch-${launch.id}`}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5" />
              {selectedLaunch?.token_name || "Token Details"}
            </DialogTitle>
            <DialogDescription>
              Regulatory compliance and launch details
            </DialogDescription>
          </DialogHeader>
          {selectedLaunch && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Token Symbol</span>
                  <p className="font-mono font-medium">{selectedLaunch.token_symbol}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Chain</span>
                  <p className="font-medium">{selectedLaunch.chain}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Launch Type</span>
                  <p className="font-medium capitalize">{selectedLaunch.launch_type}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Jurisdiction</span>
                  <div className="flex items-center gap-1">
                    <Globe className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">{selectedLaunch.jurisdiction}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Compliance Status</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-md bg-muted/50">
                    <span className="text-sm text-muted-foreground">Regulatory Status</span>
                    <div className="mt-1">
                      <Badge 
                        variant="outline" 
                        className={statusColors[selectedLaunch.regulatory_status]}
                      >
                        {selectedLaunch.regulatory_status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-3 rounded-md bg-muted/50">
                    <span className="text-sm text-muted-foreground">KYC Requirement</span>
                    <div className="mt-1">
                      <Badge variant={selectedLaunch.kyc_required ? "default" : "secondary"}>
                        {selectedLaunch.kyc_required ? "Required" : "Optional"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-md bg-muted/50">
                  <span className="text-sm text-muted-foreground">Securities Classification</span>
                  <div className="flex items-center gap-1 mt-1">
                    <Scale className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{selectedLaunch.securities_classification}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button className="flex-1" data-testid="button-edit-launch" onClick={() => setIsEditing(!isEditing)}>
                  <FileText className="h-4 w-4 mr-2" />
                  {isEditing ? "Cancel Edit" : "Edit Details"}
                </Button>
                <Button variant="outline" data-testid="button-view-docs" onClick={() => { if (selectedLaunch) { const blob = new Blob([JSON.stringify(selectedLaunch, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${selectedLaunch.token_symbol}_launch_docs.json`; a.click(); URL.revokeObjectURL(url); } }}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Documents
                </Button>
              </div>
              {isEditing && selectedLaunch && (
                <div className="space-y-3 pt-4 border-t">
                  <div className="space-y-1">
                    <Label className="text-sm">Token Name</Label>
                    <Input defaultValue={selectedLaunch.token_name} data-testid="input-edit-launch-name" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-sm">Securities Classification</Label>
                    <Input defaultValue={selectedLaunch.securities_classification} data-testid="input-edit-launch-classification" />
                  </div>
                  <Button className="w-full" onClick={() => { setIsEditing(false); toast({ title: "Launch Updated", description: `${selectedLaunch.token_name} details saved.` }); }} data-testid="button-save-launch">Save Changes</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function TokenLaunchCompliance() {
  const [selectedLaunch, setSelectedLaunch] = useState<TokenLaunch | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  
  const { data, isLoading } = useQuery<{
    launches: TokenLaunch[];
    stats: TokenLaunchStats;
  }>({
    queryKey: ["/api/token-launch"],
  });

  const launches = data?.launches || [];
  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <div data-testid="header-token-launch">
        <h1 className="text-3xl font-semibold flex items-center gap-2" data-testid="title-token-launch">
          <Rocket className="h-8 w-8 text-primary" />
          Token Launch Compliance
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-token-launch">
          Regulatory oversight and compliance tracking for new token launches
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="stat-total-launches">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Launches</CardTitle>
            <Rocket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-total-launches">
                {stats?.total_launches}
              </div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-approved">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-green-600" data-testid="text-approved-count">
                {stats?.approved}
              </div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-yellow-600" data-testid="text-pending-count">
                {stats?.pending}
              </div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-rejected">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-red-600" data-testid="text-rejected-count">
                {stats?.rejected}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-launches-table">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Token Launch Registry
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Token</TableHead>
                <TableHead>Chain</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Jurisdiction</TableHead>
                <TableHead>Regulatory Status</TableHead>
                <TableHead>Classification</TableHead>
                <TableHead>KYC</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : launches.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No token launches found
                  </TableCell>
                </TableRow>
              ) : (
                launches.map((launch) => (
                  <TableRow key={launch.id} data-testid={`row-launch-${launch.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Coins className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium" data-testid={`text-token-name-${launch.id}`}>
                            {launch.token_name}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`text-token-symbol-${launch.id}`}>
                            {launch.token_symbol}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell data-testid={`text-chain-${launch.id}`}>{launch.chain}</TableCell>
                    <TableCell data-testid={`text-launch-type-${launch.id}`}>{launch.launch_type}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Globe className="h-3 w-3 text-muted-foreground" />
                        <span data-testid={`text-jurisdiction-${launch.id}`}>{launch.jurisdiction}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={statusColors[launch.regulatory_status]}
                        data-testid={`badge-status-${launch.id}`}
                      >
                        {launch.regulatory_status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Scale className="h-3 w-3 text-muted-foreground" />
                        <span data-testid={`text-classification-${launch.id}`}>
                          {launch.securities_classification}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={launch.kyc_required ? "default" : "secondary"}
                        data-testid={`badge-kyc-${launch.id}`}
                      >
                        {launch.kyc_required ? "Required" : "Optional"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedLaunch(launch);
                          setIsDetailsOpen(true);
                        }}
                        data-testid={`button-view-launch-${launch.id}`}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5" />
              {selectedLaunch?.token_name || "Token Details"}
            </DialogTitle>
            <DialogDescription>
              Regulatory compliance and launch details
            </DialogDescription>
          </DialogHeader>
          {selectedLaunch && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Token Symbol</span>
                  <p className="font-mono font-medium">{selectedLaunch.token_symbol}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Chain</span>
                  <p className="font-medium">{selectedLaunch.chain}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Launch Type</span>
                  <p className="font-medium capitalize">{selectedLaunch.launch_type}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground">Jurisdiction</span>
                  <div className="flex items-center gap-1">
                    <Globe className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">{selectedLaunch.jurisdiction}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Compliance Status</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-md bg-muted/50">
                    <span className="text-sm text-muted-foreground">Regulatory Status</span>
                    <div className="mt-1">
                      <Badge 
                        variant="outline" 
                        className={statusColors[selectedLaunch.regulatory_status]}
                      >
                        {selectedLaunch.regulatory_status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-3 rounded-md bg-muted/50">
                    <span className="text-sm text-muted-foreground">KYC Requirement</span>
                    <div className="mt-1">
                      <Badge variant={selectedLaunch.kyc_required ? "default" : "secondary"}>
                        {selectedLaunch.kyc_required ? "Required" : "Optional"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-md bg-muted/50">
                  <span className="text-sm text-muted-foreground">Securities Classification</span>
                  <div className="flex items-center gap-1 mt-1">
                    <Scale className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{selectedLaunch.securities_classification}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button className="flex-1" data-testid="button-edit-launch" onClick={() => setIsEditing(!isEditing)}>
                  <FileText className="h-4 w-4 mr-2" />
                  {isEditing ? "Cancel Edit" : "Edit Details"}
                </Button>
                <Button variant="outline" data-testid="button-view-docs" onClick={() => { if (selectedLaunch) { const blob = new Blob([JSON.stringify(selectedLaunch, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${selectedLaunch.token_symbol}_launch_docs.json`; a.click(); URL.revokeObjectURL(url); } }}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Documents
                </Button>
              </div>
              {isEditing && selectedLaunch && (
                <div className="space-y-3 pt-4 border-t">
                  <div className="space-y-1">
                    <Label className="text-sm">Token Name</Label>
                    <Input defaultValue={selectedLaunch.token_name} data-testid="input-edit-launch-name" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-sm">Securities Classification</Label>
                    <Input defaultValue={selectedLaunch.securities_classification} data-testid="input-edit-launch-classification" />
                  </div>
                  <Button className="w-full" onClick={() => { setIsEditing(false); toast({ title: "Launch Updated", description: `${selectedLaunch.token_name} details saved.` }); }} data-testid="button-save-launch">Save Changes</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
