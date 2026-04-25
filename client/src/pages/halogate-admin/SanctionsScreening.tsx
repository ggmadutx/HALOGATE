import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Shield,
  Search,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Globe,
  Users,
  Plus,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SanctionsEntry {
  id: number;
  entityName: string;
  entityType: string;
  screeningResult: "clear" | "match" | "potential_match" | "pending";
  sanctionsList: string;
  country: string;
  screenedAt: string;
  screenedBy: string;
  notes?: string;
}

export default function SanctionsScreening() {
  const [searchQuery, setSearchQuery] = useState("");
  const [screenDialogOpen, setScreenDialogOpen] = useState(false);
  const [entityName, setEntityName] = useState("");
  const [entityType, setEntityType] = useState("entity");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: screenings,
    isLoading,
    isError,
    refetch,
  } = useQuery<SanctionsEntry[]>({
    queryKey: ["/api/admin/sanctions-screenings"],
  });

  const screenMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/admin/sanctions-screenings/run", { entityName, entityType }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sanctions-screenings"] });
      setScreenDialogOpen(false);
      setEntityName("");
      setEntityType("entity");
      toast({
        title: "Screening complete",
        description: "The entity has been screened against sanctions lists.",
      });
    },
    onError: () => {
      toast({
        title: "Screening failed",
        description: "Could not complete the sanctions screening.",
        variant: "destructive",
      });
    },
  });

  const filteredScreenings =
    screenings?.filter(
      (entry) =>
        entry.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.sanctionsList.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.country.toLowerCase().includes(searchQuery.toLowerCase()),
    ) ?? [];

  const getResultBadge = (result: SanctionsEntry["screeningResult"]) => {
    switch (result) {
      case "clear":
        return (
          <Badge variant="default" data-testid={`badge-result-${result}`}>
            <CheckCircle className="w-3 h-3 mr-1" />
            Clear
          </Badge>
        );
      case "match":
        return (
          <Badge variant="destructive" data-testid={`badge-result-${result}`}>
            <XCircle className="w-3 h-3 mr-1" />
            Match
          </Badge>
        );
      case "potential_match":
        return (
          <Badge variant="secondary" data-testid={`badge-result-${result}`}>
            <AlertTriangle className="w-3 h-3 mr-1" />
            Potential Match
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="outline" data-testid={`badge-result-${result}`}>
            <RefreshCw className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const stats = {
    total: screenings?.length ?? 0,
    clear: screenings?.filter((s) => s.screeningResult === "clear").length ?? 0,
    matches: screenings?.filter((s) => s.screeningResult === "match").length ?? 0,
    potential: screenings?.filter((s) => s.screeningResult === "potential_match").length ?? 0,
  };

  return (
    <div className="space-y-6" data-testid="sanctions-screening-page">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-muted-foreground" />
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">
              Sanctions Screening
            </h1>
            <p className="text-muted-foreground">Monitor and review sanctions screening results</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
          <Dialog open={screenDialogOpen} onOpenChange={setScreenDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Run Screening
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Run Sanctions Screening</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label htmlFor="entity-name">Entity Name / Wallet Address</Label>
                  <Input
                    id="entity-name"
                    placeholder="e.g. Acme Corp or 0x123..."
                    value={entityName}
                    onChange={(e) => setEntityName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="entity-type">Entity Type</Label>
                  <Select value={entityType} onValueChange={setEntityType}>
                    <SelectTrigger id="entity-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entity">Organization</SelectItem>
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="wallet_address">Wallet Address</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setScreenDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={() => screenMutation.mutate()}
                    disabled={!entityName.trim() || screenMutation.isPending}
                  >
                    {screenMutation.isPending ? "Screening..." : "Run Screening"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Screenings</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-screenings">
              {stats.total}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clear</CardTitle>
            <CheckCircle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-clear-count">
              {stats.clear}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Matches</CardTitle>
            <XCircle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-matches-count">
              {stats.matches}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Potential Matches</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-potential-count">
              {stats.potential}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Screening Results
            </CardTitle>
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search entities, lists, countries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-screenings"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-testid="text-screenings-error"
            >
              <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-amber-500" />
              <p className="text-sm font-medium">Failed to load screening results</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
                <RefreshCw className="w-3 h-3 mr-1" /> Retry
              </Button>
            </div>
          ) : filteredScreenings.length === 0 ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-testid="text-no-screenings"
            >
              <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No screening results found</p>
              <p className="text-sm">
                Use "Run Screening" to screen an entity against sanctions lists.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Sanctions List</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Screened At</TableHead>
                    <TableHead>Screened By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredScreenings.map((entry) => (
                    <TableRow key={entry.id} data-testid={`row-screening-${entry.id}`}>
                      <TableCell className="font-medium" data-testid={`text-entity-${entry.id}`}>
                        {entry.entityName}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {entry.entityType}
                        </Badge>
                      </TableCell>
                      <TableCell>{getResultBadge(entry.screeningResult)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {entry.sanctionsList}
                      </TableCell>
                      <TableCell className="text-sm">{entry.country}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(entry.screenedAt), "MMM d, yyyy HH:mm")}
                      </TableCell>
                      <TableCell className="text-sm">{entry.screenedBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
