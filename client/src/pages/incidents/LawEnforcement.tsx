import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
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
import {
  Shield,
  Plus,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  Scale,
  Building,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import type { LawEnforcementRequest } from "@shared/schema";
import { z } from "zod";
import {
  type LawEnforcementRequestStatus,
  getLawEnforcementRequestBadgeVariant,
  getLawEnforcementRequestLabel,
} from "@shared/status-enums";

const requestTypeLabels: Record<string, string> = {
  subpoena: "Subpoena",
  court_order: "Court Order",
  warrant: "Warrant",
  informal_request: "Informal Request",
  nsl: "National Security Letter",
};

const formSchema = z.object({
  requestType: z.enum(["subpoena", "court_order", "warrant", "informal_request", "nsl"]),
  agencyName: z.string().min(1, "Agency name is required"),
  agencyCountry: z.string().min(1, "Agency country is required"),
  officerName: z.string().optional(),
  officerBadge: z.string().optional(),
  officerEmail: z.string().email().optional().or(z.literal("")),
  legalBasis: z.string().min(1, "Legal basis is required"),
  courtOrder: z.boolean().optional(),
  subpoenaNumber: z.string().optional(),
  requestedData: z.string().min(1, "Description of requested data is required"),
  affectedUsers: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function LawEnforcement({ showHeader = true }: { showHeader?: boolean }) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LawEnforcementRequest | null>(null);
  const { toast } = useToast();

  const {
    data: requests,
    isLoading,
    isError,
  } = useQuery<LawEnforcementRequest[]>({
    queryKey: ["/api/law-enforcement"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requestType: "subpoena",
      agencyName: "",
      agencyCountry: "",
      officerName: "",
      officerBadge: "",
      officerEmail: "",
      legalBasis: "",
      courtOrder: false,
      subpoenaNumber: "",
      requestedData: "",
      affectedUsers: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/law-enforcement", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/law-enforcement"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Request Logged",
        description: "Law enforcement request has been recorded for review",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log request.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      reviewNotes,
    }: {
      id: string;
      status: string;
      reviewNotes?: string;
    }) => {
      return apiRequest("PATCH", `/api/law-enforcement/${id}`, { status, reviewNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/law-enforcement"] });
      setSelectedRequest(null);
      toast({
        title: "Request Updated",
        description: "Law enforcement request status updated.",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  const pendingRequests =
    requests?.filter((r) => ["received", "under_review"].includes(r.status || "")) || [];
  const processedRequests =
    requests?.filter((r) => !["received", "under_review"].includes(r.status || "")) || [];

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold">Law Enforcement Portal</h1>{" "}
            <p className="text-muted-foreground mt-1">
              Formal channel for government data requests per
            </p>{" "}
          </div>{" "}
          <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-new-le-request">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Log New Request
          </Button>{" "}
        </div>
      )}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Log Law Enforcement Request</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Record formal data requests from government agencies
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={form.control}
                  name="requestType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Request Type</FormLabel>{" "}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-request-type">
                            {" "}
                            <SelectValue placeholder="Select type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="subpoena">Subpoena</SelectItem>{" "}
                          <SelectItem value="court_order">Court Order</SelectItem>{" "}
                          <SelectItem value="warrant">Warrant</SelectItem>{" "}
                          <SelectItem value="informal_request">Informal Request</SelectItem>{" "}
                          <SelectItem value="nsl">National Security Letter</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="legalBasis"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Legal Basis</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="e.g., 18 U.S.C. 2703"
                          data-testid="input-legal-basis"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={form.control}
                  name="agencyName"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Agency Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="e.g., FBI, SEC, DOJ"
                          data-testid="input-agency-name"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="agencyCountry"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Jurisdiction</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="e.g., United States"
                          data-testid="input-agency-country"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <div className="grid grid-cols-3 gap-4">
                {" "}
                <FormField
                  control={form.control}
                  name="officerName"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Officer Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="Requesting officer"
                          data-testid="input-officer-name"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="officerBadge"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Badge Number</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="Badge/ID"
                          data-testid="input-officer-badge"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="subpoenaNumber"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Case/Subpoena #</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          {...field}
                          placeholder="Reference number"
                          data-testid="input-subpoena-number"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="requestedData"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Requested Data</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        {...field}
                        placeholder="Describe the specific data being requested..."
                        rows={3}
                        data-testid="input-requested-data"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="affectedUsers"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Affected Users</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        {...field}
                        placeholder="List wallet addresses, email addresses, or user IDs..."
                        rows={2}
                        data-testid="input-affected-users"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="flex justify-end gap-2 pt-4">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-le-request"
                >
                  {" "}
                  {createMutation.isPending ? "Logging..." : "Log Request"}
                </Button>{" "}
              </div>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <AlertTriangle className="h-5 w-5 text-amber-500" />{" "}
            <CardTitle className="text-lg">Important Notice</CardTitle>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-sm text-muted-foreground">
            All law enforcement requests must be submitted
          </p>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div className="grid gap-6 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                {" "}
                <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-requests">
                  {requests?.length || 0}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Total Requests</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-amber-100 dark:bg-amber-900/30">
                {" "}
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-pending-requests">
                  {pendingRequests.length}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Pending Review</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                {" "}
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-fulfilled-requests">
                  {" "}
                  {requests?.filter((r) => r.status === "fulfilled").length || 0}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Fulfilled</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-red-100 dark:bg-red-900/30">
                {" "}
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-rejected-requests">
                  {" "}
                  {requests?.filter((r) => r.status === "rejected").length || 0}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Rejected</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {isLoading ? (
        <div className="space-y-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              {" "}
              <CardContent className="p-6">
                {" "}
                <Skeleton className="h-6 w-1/3 mb-2" /> <Skeleton className="h-4 w-2/3" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {" "}
          {pendingRequests.length > 0 && (
            <div className="space-y-4">
              {" "}
              <h2 className="text-xl font-semibold flex items-center gap-2">
                {" "}
                <Clock className="h-5 w-5 text-amber-500" /> Pending Requests
              </h2>{" "}
              {pendingRequests.map((request) => (
                <Card key={request.id} className="hover-elevate">
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="flex items-start justify-between gap-4">
                      {" "}
                      <div className="flex-1">
                        {" "}
                        <div className="flex items-center gap-2 mb-2">
                          {" "}
                          <Badge
                            variant={getLawEnforcementRequestBadgeVariant(
                              (request.status as LawEnforcementRequestStatus) || "received",
                            )}
                          >
                            {" "}
                            {getLawEnforcementRequestLabel(
                              (request.status as LawEnforcementRequestStatus) || "received",
                            )}
                          </Badge>{" "}
                          <Badge variant="outline">
                            {" "}
                            {requestTypeLabels[request.requestType] || request.requestType}
                          </Badge>{" "}
                          <span className="text-sm text-muted-foreground">
                            {" "}
                            Case: {request.caseNumber}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-4 text-sm">
                          {" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Building className="h-4 w-4" /> {request.agencyName} (
                            {request.agencyCountry})
                          </span>{" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Scale className="h-4 w-4" /> {request.legalBasis}
                          </span>{" "}
                        </div>{" "}
                        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                          {" "}
                          {request.requestedData}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground mt-2">
                          {" "}
                          Received:{" "}
                          {request.createdAt ? format(new Date(request.createdAt), "PPp") : "N/A"}
                        </p>{" "}
                      </div>{" "}
                      <div className="flex gap-2">
                        {" "}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedRequest(request)}
                          data-testid={`button-view-request-${request.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4 mr-1" /> Review
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          )}
          {processedRequests.length > 0 && (
            <div className="space-y-4">
              {" "}
              <h2 className="text-xl font-semibold flex items-center gap-2">
                {" "}
                <CheckCircle className="h-5 w-5 text-green-500" /> Processed Requests
              </h2>{" "}
              {processedRequests.map((request) => (
                <Card key={request.id}>
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="flex items-start justify-between gap-4">
                      {" "}
                      <div className="flex-1">
                        {" "}
                        <div className="flex items-center gap-2 mb-2">
                          {" "}
                          <Badge
                            variant={getLawEnforcementRequestBadgeVariant(
                              (request.status as LawEnforcementRequestStatus) || "received",
                            )}
                          >
                            {" "}
                            {getLawEnforcementRequestLabel(
                              (request.status as LawEnforcementRequestStatus) || "received",
                            )}
                          </Badge>{" "}
                          <Badge variant="outline">
                            {" "}
                            {requestTypeLabels[request.requestType] || request.requestType}
                          </Badge>{" "}
                          <span className="text-sm text-muted-foreground">
                            {" "}
                            Case: {request.caseNumber}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-4 text-sm">
                          {" "}
                          <span>
                            {request.agencyName} ({request.agencyCountry})
                          </span>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground mt-2">
                          {" "}
                          Processed:{" "}
                          {request.fulfilledAt
                            ? format(new Date(request.fulfilledAt), "PPp")
                            : "N/A"}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          )}
          {requests?.length === 0 && (
            <Card>
              {" "}
              <CardContent className="p-12 text-center">
                {" "}
                <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                <h3 className="text-lg font-medium">No Law Enforcement Requests</h3>{" "}
                <p className="text-muted-foreground mt-1">
                  All government data requests will be logged here
                </p>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </div>
      )}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Review Request</DialogTitle>{" "}
            <DialogDescription> Case: {selectedRequest?.caseNumber}</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedRequest && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4 text-sm">
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Agency</p>{" "}
                  <p className="text-muted-foreground">{selectedRequest.agencyName}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Jurisdiction</p>{" "}
                  <p className="text-muted-foreground">{selectedRequest.agencyCountry}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Legal Basis</p>{" "}
                  <p className="text-muted-foreground">{selectedRequest.legalBasis}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Request Type</p>{" "}
                  <p className="text-muted-foreground">
                    {" "}
                    {requestTypeLabels[selectedRequest.requestType] || selectedRequest.requestType}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium text-sm">Requested Data</p>{" "}
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedRequest.requestedData}
                </p>{" "}
              </div>{" "}
              {selectedRequest.affectedUsers && (
                <div>
                  {" "}
                  <p className="font-medium text-sm">Affected Users</p>{" "}
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedRequest.affectedUsers}
                  </p>{" "}
                </div>
              )}
              <div className="flex gap-2 pt-4">
                {" "}
                <Button
                  variant="destructive"
                  onClick={() =>
                    updateMutation.mutate({
                      id: selectedRequest.id,
                      status: "rejected",
                      reviewNotes: "Request does not meet legal requirements",
                    })
                  }
                  disabled={updateMutation.isPending}
                  data-testid="button-reject-request"
                >
                  {" "}
                  Reject
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={() =>
                    updateMutation.mutate({ id: selectedRequest.id, status: "under_review" })
                  }
                  disabled={updateMutation.isPending}
                  data-testid="button-review-request"
                >
                  {" "}
                  Mark Under Review
                </Button>{" "}
                <Button
                  onClick={() =>
                    updateMutation.mutate({ id: selectedRequest.id, status: "approved" })
                  }
                  disabled={updateMutation.isPending}
                  data-testid="button-approve-request"
                >
                  {" "}
                  Approve
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export function LawEnforcementContent() {
  return <LawEnforcement showHeader={false} />;
}
