import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DollarSign,
  Clock,
  CheckCircle2,
  Plus,
  Calendar,
  TrendingUp,
  FileText,
  AlertTriangle,
  Megaphone,
  Monitor,
  BookOpen,
  GraduationCap,
  XCircle,
  Receipt,
  Crown,
  ArrowUp,
} from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { formatCurrencyCents as formatCurrency } from "@/lib/adminUtils";

interface MdfRequest {
  id: number;
  partnerId: number;
  partnerCode: string;
  requestType: "event_marketing" | "digital_campaign" | "content_development" | "training_event";
  eventName: string;
  description: string | null;
  requestedAmount: number;
  approvedAmount: number | null;
  activityStartDate: string;
  activityEndDate: string;
  status: "pending" | "approved" | "rejected" | "completed";
  submittedAt: string;
  receiptsSubmitted: boolean;
}

interface MdfBudget {
  totalBudget: number;
  usedBudget: number;
  remainingBudget: number;
  fiscalYear: number;
}

interface PartnerInfo {
  id: string;
  partnerId: string;
  tier: string;
  partnerCode: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  approved: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  rejected: "bg-red-500/20 text-red-600 dark:text-red-400",
  completed: "bg-green-500/20 text-green-600 dark:text-green-400",
};

const requestTypeConfig: Record<string, { label: string; icon: typeof Megaphone; color: string }> =
  {
    event_marketing: {
      label: "Event Marketing",
      icon: Megaphone,
      color: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
    },
    digital_campaign: {
      label: "Digital Campaign",
      icon: Monitor,
      color: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
    },
    content_development: {
      label: "Content Development",
      icon: BookOpen,
      color: "bg-teal-500/20 text-teal-600 dark:text-teal-400",
    },
    training_event: {
      label: "Training Event",
      icon: GraduationCap,
      color: "bg-orange-500/20 text-orange-600 dark:text-orange-400",
    },
  };

const newRequestSchema = z.object({
  requestType: z.enum([
    "event_marketing",
    "digital_campaign",
    "content_development",
    "training_event",
  ]),
  eventName: z.string().min(3, "Event name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  requestedAmount: z.number().min(100, "Minimum request is $1"),
  activityStartDate: z.string().min(1, "Start date is required"),
  activityEndDate: z.string().min(1, "End date is required"),
});

type NewRequestFormData = z.infer<typeof newRequestSchema>;

function TierUpgradeMessage() {
  return (
    <Card className="border-amber-500/30" data-testid="card-tier-upgrade">
      {" "}
      <CardContent className="p-8">
        {" "}
        <div className="flex flex-col items-center text-center space-y-4">
          {" "}
          <div className="p-4 rounded-full bg-amber-500/10">
            {" "}
            <Crown className="h-12 w-12 text-amber-500" />{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <h2 className="text-2xl font-bold" data-testid="text-upgrade-title">
              {" "}
              Marketing Development Funds
            </h2>{" "}
            <p className="text-muted-foreground max-w-md">
              MDF is available for Gold and Platinum tier
            </p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {" "}
            <ArrowUp className="h-4 w-4" />{" "}
            <span>Upgrade to Gold tier to unlock MDF benefits</span>{" "}
          </div>{" "}
          <Button variant="default" asChild data-testid="button-view-tier-progress">
            <Link href="/partners/tier">
              {" "}
              <TrendingUp className="h-4 w-4 mr-2" /> View Tier Progress
            </Link>
          </Button>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export default function PartnerMDF({
  partnerInfo,
  isLoadingPartner,
}: {
  partnerInfo: PartnerInfo | undefined;
  isLoadingPartner: boolean;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const currentFiscalYear = new Date().getFullYear();

  const partnerId = partnerInfo?.id;
  const partnerTier = partnerInfo?.tier || "registered";
  const isEligible =
    partnerTier.toLowerCase() === "gold" || partnerTier.toLowerCase() === "platinum";

  const {
    data: mdfBudget,
    isLoading: isLoadingBudget,
    isError: isErrorBudget,
  } = useQuery<MdfBudget>({
    queryKey: ["/api/partner/mdf-budget", partnerId, currentFiscalYear],
    enabled: !!partnerId && isEligible,
  });

  const {
    data: mdfRequests,
    isLoading: isLoadingRequests,
    isError: isErrorRequests,
    error,
  } = useQuery<MdfRequest[]>({
    queryKey: ["/api/partner/mdf-requests", partnerId],
    enabled: !!partnerId && isEligible,
  });

  const form = useForm<NewRequestFormData>({
    resolver: zodResolver(newRequestSchema),
    defaultValues: {
      requestType: "event_marketing",
      eventName: "",
      requestedAmount: 0,
      activityStartDate: "",
      activityEndDate: "",
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: NewRequestFormData) => {
      if (!isEligible) {
        throw new Error("MDF is only available for Gold and Platinum tier partners");
      }
      const { apiRequest } = await import("@/lib/queryClient");
      const res = await apiRequest("POST", "/api/partner/mdf-requests", {
        ...data,
        partnerId: partnerInfo?.id,
        partnerCode: partnerInfo?.partnerCode,
      });
      return await res.json();
    },
    onSuccess: () => {
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Request Submitted",
        description: "Your MDF request submitted for review.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/partner/mdf-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/partner/mdf-budget"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit MDF request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: NewRequestFormData) => {
    if (!isEligible) {
      toast({
        title: "Access Denied",
        description: "MDF is only available for Gold and Platinum",
        variant: "destructive",
      });
      return;
    }
    createRequestMutation.mutate(data);
  };

  const filteredRequests = (mdfRequests || []).filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    return true;
  });

  const pendingCount = (mdfRequests || []).filter((r) => r.status === "pending").length;
  const approvedCount = (mdfRequests || []).filter((r) => r.status === "approved").length;
  const completedCount = (mdfRequests || []).filter((r) => r.status === "completed").length;

  const budgetUsedPercent = mdfBudget
    ? Math.round((mdfBudget.usedBudget / mdfBudget.totalBudget) * 100)
    : 0;

  if (isLoadingPartner) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (!isEligible) {
    return (
      <div className="space-y-6">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-mdf-title">
            {" "}
            Marketing Development Funds
          </h1>{" "}
          <p className="text-muted-foreground">Co-marketing funds for partner activities</p>{" "}
        </div>{" "}
        <TierUpgradeMessage />{" "}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        {" "}
        <AlertTriangle className="h-12 w-12 text-destructive" />{" "}
        <h2 className="text-xl font-semibold">Unable to load MDF data</h2>{" "}
        <p className="text-muted-foreground text-center max-w-md">
          Please ensure you are logged in as a
        </p>{" "}
      </div>
    );
  }

  if (isLoadingBudget || isLoadingRequests) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-mdf-title">
            {" "}
            Marketing Development Funds
          </h1>{" "}
          <p className="text-muted-foreground">
            {" "}
            Co-marketing funds for partner activities - FY{currentFiscalYear}
          </p>{" "}
        </div>{" "}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-new-request">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Request
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-lg">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Submit MDF Request</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Request marketing development funds for your partner activities.
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <FormField
                  control={form.control}
                  name="requestType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Activity Type</FormLabel>{" "}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-request-type">
                            {" "}
                            <SelectValue placeholder="Select activity type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="event_marketing">Event Marketing</SelectItem>{" "}
                          <SelectItem value="digital_campaign">Digital Campaign</SelectItem>{" "}
                          <SelectItem value="content_development">Content Development</SelectItem>{" "}
                          <SelectItem value="training_event">Training Event</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="eventName"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Event / Activity Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="e.g., Privacy Summit 2026"
                          data-testid="input-event-name"
                          {...field}
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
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
                          placeholder="Describe the activity and expected outcomes..."
                          className="resize-none"
                          data-testid="input-description"
                          {...field}
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="requestedAmount"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Requested Amount (cents)</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="number"
                          placeholder="500000"
                          data-testid="input-amount"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="activityStartDate"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Start Date</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input type="date" data-testid="input-start-date" {...field} />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="activityEndDate"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>End Date</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input type="date" data-testid="input-end-date" {...field} />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <div className="flex justify-end gap-2 pt-4">
                  {" "}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel-request"
                  >
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    type="submit"
                    disabled={createRequestMutation.isPending}
                    data-testid="button-submit-request"
                  >
                    {" "}
                    {createRequestMutation.isPending ? "Submitting..." : "Submit Request"}
                  </Button>{" "}
                </div>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <Card data-testid="card-mdf-budget">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <DollarSign className="h-5 w-5 text-primary" /> MDF Budget
          </CardTitle>{" "}
          <CardDescription>Your marketing development fund allocation</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between text-sm">
              {" "}
              <span className="text-muted-foreground">Budget Used</span>{" "}
              <span className="font-medium" data-testid="text-budget-percent">
                {" "}
                {budgetUsedPercent}%
              </span>{" "}
            </div>{" "}
            <Progress
              value={budgetUsedPercent}
              className="h-3"
              data-testid="progress-budget"
            />{" "}
          </div>{" "}
          <div className="grid grid-cols-3 gap-4">
            {" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <p className="text-sm text-muted-foreground mb-1">Total Budget</p>{" "}
              <p className="text-2xl font-bold" data-testid="text-total-budget">
                {" "}
                {formatCurrency(mdfBudget?.totalBudget || 0)}
              </p>{" "}
            </div>{" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <p className="text-sm text-muted-foreground mb-1">Used</p>{" "}
              <p
                className="text-2xl font-bold text-amber-600 dark:text-amber-400"
                data-testid="text-used-budget"
              >
                {" "}
                {formatCurrency(mdfBudget?.usedBudget || 0)}
              </p>{" "}
            </div>{" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <p className="text-sm text-muted-foreground mb-1">Remaining</p>{" "}
              <p
                className="text-2xl font-bold text-green-600 dark:text-green-400"
                data-testid="text-remaining-budget"
              >
                {" "}
                {formatCurrency(mdfBudget?.remainingBudget || 0)}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-pending-requests">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-amber-500/10">
                {" "}
                <Clock className="h-5 w-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-pending-count">
                  {" "}
                  {pendingCount}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Pending</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-approved-requests">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-500/10">
                {" "}
                <CheckCircle2 className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-approved-count">
                  {" "}
                  {approvedCount}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Approved</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-completed-requests">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <Receipt className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-completed-count">
                  {" "}
                  {completedCount}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Completed</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-total-requests">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-primary/10">
                {" "}
                <FileText className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-requests">
                  {" "}
                  {(mdfRequests || []).length}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Total Requests</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-mdf-requests">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <FileText className="h-5 w-5 text-primary" /> MDF Requests
            </CardTitle>{" "}
            <CardDescription>All submitted MDF requests</CardDescription>{" "}
          </div>{" "}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            {" "}
            <SelectTrigger className="w-36" data-testid="select-status-filter">
              {" "}
              <SelectValue placeholder="Status" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Status</SelectItem>{" "}
              <SelectItem value="pending">Pending</SelectItem>{" "}
              <SelectItem value="approved">Approved</SelectItem>{" "}
              <SelectItem value="rejected">Rejected</SelectItem>{" "}
              <SelectItem value="completed">Completed</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Activity</TableHead> <TableHead>Type</TableHead>{" "}
                <TableHead>Dates</TableHead> <TableHead>Status</TableHead>{" "}
                <TableHead className="text-right">Requested</TableHead>{" "}
                <TableHead className="text-right">Approved</TableHead>{" "}
                <TableHead>Receipts</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {filteredRequests.map((request) => {
                const typeConfig = requestTypeConfig[request.requestType];
                const TypeIcon = typeConfig?.icon || FileText;
                return (
                  <TableRow key={request.id} data-testid={`row-mdf-request-${request.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <div className="font-medium" data-testid={`text-event-name-${request.id}`}>
                        {" "}
                        {request.eventName}
                      </div>{" "}
                      {request.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
                          {" "}
                          {request.description}
                        </p>
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge className={typeConfig?.color || ""}>
                        {" "}
                        <TypeIcon className="h-3 w-3 mr-1" />{" "}
                        {typeConfig?.label || request.requestType}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground">
                      {" "}
                      <div className="flex items-center gap-1 text-sm">
                        {" "}
                        <Calendar className="h-3 w-3" />{" "}
                        {format(new Date(request.activityStartDate), "MMM d")} -{" "}
                        {format(new Date(request.activityEndDate), "MMM d, yyyy")}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={statusColors[request.status]}
                        data-testid={`badge-status-${request.id}`}
                      >
                        {" "}
                        {request.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                        {request.status === "approved" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                        {request.status === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                        {request.status === "completed" && <Receipt className="h-3 w-3 mr-1" />}
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell
                      className="text-right font-medium"
                      data-testid={`text-requested-${request.id}`}
                    >
                      {" "}
                      {formatCurrency(request.requestedAmount)}
                    </TableCell>{" "}
                    <TableCell
                      className="text-right font-medium"
                      data-testid={`text-approved-${request.id}`}
                    >
                      {" "}
                      {request.approvedAmount !== null ? (
                        <span className="text-green-600 dark:text-green-400">
                          {" "}
                          {formatCurrency(request.approvedAmount)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">--</span>
                      )}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      {request.receiptsSubmitted ? (
                        <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">
                          {" "}
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Submitted
                        </Badge>
                      ) : request.status === "approved" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            window.open(
                              `mailto:partners@halogate.io?subject=MDF%20Receipts%20—%20${request.id.toUpperCase()}`,
                              "_blank",
                            )
                          }
                          data-testid={`button-submit-receipts-${request.id}`}
                        >
                          {" "}
                          <Receipt className="h-3 w-3 mr-1" /> Submit
                        </Button>
                      ) : (
                        <span className="text-muted-foreground text-sm">--</span>
                      )}
                    </TableCell>{" "}
                  </TableRow>
                );
              })}
              {filteredRequests.length === 0 && (
                <TableRow>
                  {" "}
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {" "}
                    No MDF requests found matching your filters.
                  </TableCell>{" "}
                </TableRow>
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
