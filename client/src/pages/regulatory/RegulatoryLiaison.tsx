import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Handshake,
  Plus,
  Building2,
  Globe,
  Calendar,
  MessageSquare,
  CheckCircle,
  Clock,
  AlertTriangle,
  Users,
  FileText,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";

interface Regulator {
  id: string;
  name: string;
  type: "federal" | "state" | "international" | "industry";
  jurisdiction: string;
  relationshipStatus: "active" | "developing" | "inactive" | "pending";
  engagementCount: number;
  primaryContact: string;
  lastEngagement: string;
}

interface Engagement {
  id: string;
  regulatorId: string;
  regulatorName: string;
  type: "meeting" | "inquiry" | "submission" | "consultation" | "examination";
  date: string;
  topics: string[];
  outcome: string;
  followUpStatus: "none" | "pending" | "completed" | "overdue";
  notes: string;
}

interface LiaisonStats {
  activeLiaisons: number;
  totalEngagements: number;
  openMatters: number;
}

const regulatorTypeColors = {
  federal: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  state: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  international: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  industry: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

const relationshipColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  developing: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  inactive: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
};

const engagementTypeLabels = {
  meeting: "Meeting",
  inquiry: "Inquiry",
  submission: "Submission",
  consultation: "Consultation",
  examination: "Examination",
};

const followUpColors = {
  none: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  overdue: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const followUpIcons = {
  none: Clock,
  pending: Clock,
  completed: CheckCircle,
  overdue: AlertTriangle,
};

export default function RegulatoryLiaison() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newRegulator, setNewRegulator] = useState({
    name: "",
    type: "federal" as const,
    jurisdiction: "",
    primaryContact: "",
  });

  const { data: regulatorsData, isLoading: isLoadingRegulators } = useQuery<{
    regulators: Regulator[];
    stats: LiaisonStats;
  }>({
    queryKey: ["/api/liaison/regulators"],
  });

  const { data: engagementsData, isLoading: isLoadingEngagements } = useQuery<{
    engagements: Engagement[];
  }>({
    queryKey: ["/api/liaison/engagements"],
  });

  const addRegulatorMutation = useMutation({
    mutationFn: async (data: typeof newRegulator) => {
      const res = await apiRequest("POST", "/api/liaison/regulators", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/liaison/regulators"] });
      setIsAddDialogOpen(false);
      setNewRegulator({ name: "", type: "federal", jurisdiction: "", primaryContact: "" });
      toast({ title: "Regulator added successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to add regulator", description: error?.message, variant: "destructive" });
    },
  });

  const regulators = regulatorsData?.regulators ?? [];
  const stats = regulatorsData?.stats ?? { activeLiaisons: 0, totalEngagements: 0, openMatters: 0 };
  const engagements = engagementsData?.engagements ?? [];

  const upcomingEngagements = engagements.filter(
    (e) => new Date(e.date) > new Date()
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 5);

  const handleAddRegulator = () => {
    if (!newRegulator.name || !newRegulator.jurisdiction) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    addRegulatorMutation.mutate(newRegulator);
  };

  return (
    <div className="space-y-6">
      <div data-testid="header-regulatory-liaison">
        <h1 className="text-3xl font-semibold flex items-center gap-2" data-testid="title-regulatory-liaison">
          <Handshake className="h-8 w-8 text-primary" />
          Regulatory Liaison Network
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-regulatory-liaison">
          Manage regulatory relationships and track engagement activities across jurisdictions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="stat-active-liaisons">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Liaisons</p>
                <p className="text-3xl font-bold">{stats.activeLiaisons}</p>
              </div>
              <Users className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-total-engagements">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Engagements</p>
                <p className="text-3xl font-bold">{stats.totalEngagements}</p>
              </div>
              <MessageSquare className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-open-matters">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Matters</p>
                <p className="text-3xl font-bold">{stats.openMatters}</p>
              </div>
              <FileText className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Regulatory Relationships
                  </CardTitle>
                  <CardDescription>
                    Manage your organization's regulator contacts and relationships
                  </CardDescription>
                </div>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-regulator">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Regulator
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Regulatory Contact</DialogTitle>
                      <DialogDescription>
                        Add a new regulatory body to your liaison network
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="regulator-name">Regulator Name</Label>
                        <Input
                          id="regulator-name"
                          value={newRegulator.name}
                          onChange={(e) => setNewRegulator({ ...newRegulator, name: e.target.value })}
                          placeholder="e.g., SEC, FINRA, FCA"
                          data-testid="input-regulator-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="regulator-type">Type</Label>
                        <Select
                          value={newRegulator.type}
                          onValueChange={(value: typeof newRegulator.type) =>
                            setNewRegulator({ ...newRegulator, type: value })
                          }
                        >
                          <SelectTrigger data-testid="select-regulator-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="federal">Federal</SelectItem>
                            <SelectItem value="state">State</SelectItem>
                            <SelectItem value="international">International</SelectItem>
                            <SelectItem value="industry">Industry/SRO</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="jurisdiction">Jurisdiction</Label>
                        <Input
                          id="jurisdiction"
                          value={newRegulator.jurisdiction}
                          onChange={(e) => setNewRegulator({ ...newRegulator, jurisdiction: e.target.value })}
                          placeholder="e.g., United States, European Union"
                          data-testid="input-jurisdiction"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="primary-contact">Primary Contact</Label>
                        <Input
                          id="primary-contact"
                          value={newRegulator.primaryContact}
                          onChange={(e) => setNewRegulator({ ...newRegulator, primaryContact: e.target.value })}
                          placeholder="Contact name or department"
                          data-testid="input-primary-contact"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddRegulator}
                        disabled={addRegulatorMutation.isPending}
                        data-testid="button-submit-regulator"
                      >
                        {addRegulatorMutation.isPending && (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        )}
                        Add Regulator
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingRegulators ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-40" />
                  ))}
                </div>
              ) : regulators.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Building2 className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No regulatory relationships</p>
                  <p className="text-xs mt-1">Add your first regulatory contact to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {regulators.map((regulator) => (
                    <div
                      key={regulator.id}
                      className="p-4 rounded-md border"
                      data-testid={`regulator-${regulator.id}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <p className="font-medium">{regulator.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={regulatorTypeColors[regulator.type]} variant="outline">
                              {regulator.type}
                            </Badge>
                            <Badge className={relationshipColors[regulator.relationshipStatus]} variant="outline">
                              {regulator.relationshipStatus}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <span>{regulator.jurisdiction}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{regulator.primaryContact}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Engagements</span>
                          <span className="font-medium">{regulator.engagementCount}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Last engagement: {format(new Date(regulator.lastEngagement), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming Engagements
              </CardTitle>
              <CardDescription>
                Scheduled regulatory meetings and deadlines
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingEngagements ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : upcomingEngagements.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <Calendar className="h-10 w-10 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No upcoming engagements</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingEngagements.map((engagement) => (
                    <div
                      key={engagement.id}
                      className="p-3 rounded-md border"
                      data-testid={`upcoming-${engagement.id}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <Badge variant="secondary" className="text-xs">
                          {engagementTypeLabels[engagement.type]}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(engagement.date), "MMM d")}
                        </span>
                      </div>
                      <p className="text-sm font-medium">{engagement.regulatorName}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {engagement.topics.slice(0, 2).map((topic) => (
                          <Badge key={topic} variant="outline" className="text-xs">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Engagement Log
          </CardTitle>
          <CardDescription>
            Complete history of regulatory interactions and outcomes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingEngagements ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : engagements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mb-3 opacity-40" />
              <p className="text-sm font-medium">No engagements recorded</p>
              <p className="text-xs mt-1">Log regulatory interactions to track your liaison activities</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Regulator</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Topics</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead>Follow-up</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {engagements.slice(0, 10).map((engagement) => {
                  const FollowUpIcon = followUpIcons[engagement.followUpStatus];
                  return (
                    <TableRow key={engagement.id} data-testid={`engagement-${engagement.id}`}>
                      <TableCell>
                        <Badge variant="secondary">
                          {engagementTypeLabels[engagement.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{engagement.regulatorName}</TableCell>
                      <TableCell>{format(new Date(engagement.date), "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {engagement.topics.slice(0, 2).map((topic) => (
                            <Badge key={topic} variant="outline" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                          {engagement.topics.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{engagement.topics.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">{engagement.outcome}</TableCell>
                      <TableCell>
                        <Badge className={followUpColors[engagement.followUpStatus]} variant="outline">
                          <FollowUpIcon className="h-3 w-3 mr-1" />
                          {engagement.followUpStatus}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
