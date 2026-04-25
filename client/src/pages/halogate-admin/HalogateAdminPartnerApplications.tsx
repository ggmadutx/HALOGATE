import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Building2,
  User,
  Mail,
  Phone,
  Globe,
  Handshake,
  Calendar,
  FileText,
  Eye,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ResellerPartner } from "@shared/schema";
import { format } from "date-fns";
import { ESignModal } from "@/components/ui/ESignModal";
import { Pen } from "lucide-react";
import {
  type ApplicationReviewStatus,
  getApplicationReviewBadgeVariant,
  getApplicationReviewLabel,
} from "@shared/status-enums";

interface PartnerApplication {
  id: string;
  companyName: string;
  website?: string;
  country?: string;
  employeeCount?: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  contactTitle?: string;
  partnerType?: string;
  primaryVerticals?: string[];
  whyPartner?: string;
  experience?: string;
  status: "pending" | "under_review" | "approved" | "rejected";
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
}

function deriveApplicationStatus(
  partner: ResellerPartner,
): "pending" | "under_review" | "approved" | "rejected" {
  if (partner.isActive) return "approved";
  if (partner.notes?.includes("[REJECTED]")) return "rejected";
  if (partner.notes?.includes("[UNDER REVIEW]")) return "under_review";
  return "pending";
}

function mapPartnerToApplication(partner: ResellerPartner): PartnerApplication {
  return {
    id: partner.id,
    companyName: partner.companyName,
    website: partner.website || "",
    country: partner.country || "",
    employeeCount: partner.employeeCount || "",
    contactName: partner.contactName,
    contactEmail: partner.contactEmail,
    contactPhone: partner.contactPhone || "",
    contactTitle: partner.contactTitle || "",
    partnerType: partner.partnerType || "reseller",
    primaryVerticals: partner.primaryVerticals || [],
    whyPartner: partner.whyPartner || "",
    experience: partner.experience || "",
    status: deriveApplicationStatus(partner),
    submittedAt:
      partner.createdAt instanceof Date
        ? partner.createdAt.toISOString()
        : partner.createdAt || new Date().toISOString(),
    reviewedAt:
      partner.reviewedAt instanceof Date ? partner.reviewedAt.toISOString() : partner.reviewedAt,
    reviewedBy: partner.reviewedBy || undefined,
    reviewNotes: partner.notes?.replace("[REJECTED] ", "").replace("[UNDER REVIEW] ", "") || "",
  };
}

const statusIconMap: Record<string, typeof Clock> = {
  pending: Clock,
  under_review: Eye,
  approved: CheckCircle2,
  rejected: XCircle,
};

const partnerTypeLabels: Record<string, string> = {
  reseller: "Reseller Partner",
  referral: "Referral Partner",
  technology: "Technology Partner",
  consulting: "Consulting Partner",
};

interface ApplicationsContentProps {
  showHeader?: boolean;
}

const PARTNER_AGREEMENT_CONTENT = `RESELLER PARTNER MASTER AGREEMENT

This Reseller Partner Master Agreement ("Agreement") is entered into by and between Halogate, a sole proprietorship based in Dallas, Texas ("Halogate") and the Partner organization identified in the signature block below ("Partner").

1. APPOINTMENT
Halogate hereby appoints Partner as a non-exclusive reseller of Halogate's privacy compliance platform and related services.

2. PARTNER OBLIGATIONS
Partner agrees to:
- Maintain current knowledge of Halogate products and pricing
- Provide first-level customer support
- Adhere to Halogate brand guidelines
- Meet quarterly business review requirements

3. PRICING AND COMMISSIONS
Commission rates and pricing are defined in the Partner Portal based on Partner tier level.

4. TERM AND TERMINATION
This Agreement is effective upon signature and continues for one (1) year, with automatic renewal unless terminated with 30 days written notice.

5. CONFIDENTIALITY
Partner shall maintain confidentiality of all Halogate proprietary information.

6. COMPLIANCE
Partner shall comply with all applicable laws and regulations in the territories where they operate.

By signing below, Partner agrees to the terms of this Agreement.`;

export function ApplicationsContent({ showHeader = false }: ApplicationsContentProps) {
  const { toast } = useToast();
  const [selectedApp, setSelectedApp] = useState<PartnerApplication | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [esignModalOpen, setEsignModalOpen] = useState(false);
  const [partnerForEsign, setPartnerForEsign] = useState<PartnerApplication | null>(null);

  const {
    data: rawApplications,
    isLoading,
    isError,
  } = useQuery<ResellerPartner[]>({
    queryKey: ["/api/partner-applications"],
  });

  const applications: PartnerApplication[] = rawApplications?.map(mapPartnerToApplication) || [];

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      reviewNotes,
    }: {
      id: string;
      status: string;
      reviewNotes: string;
    }) => {
      return apiRequest("PATCH", `/api/partner-applications/${id}`, { status, reviewNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner-applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reseller-partners"] });
      setIsDetailOpen(false);
      setSelectedApp(null);
      toast({
        title: "Status Updated",
        description: `Application status updated.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update application status.",
        variant: "destructive",
      });
    },
  });

  const openDetail = (app: PartnerApplication) => {
    setSelectedApp(app);
    setNewStatus(app.status);
    setReviewNotes(app.reviewNotes || "");
    setIsDetailOpen(true);
  };

  const handleStatusUpdate = () => {
    if (!selectedApp) return;
    updateMutation.mutate({ id: selectedApp.id, status: newStatus, reviewNotes });
  };

  const filteredApps = applications.filter((app) => {
    if (activeTab === "pending") return app.status === "pending" || app.status === "under_review";
    if (activeTab === "approved") return app.status === "approved";
    if (activeTab === "rejected") return app.status === "rejected";
    return true;
  });

  const pendingCount = applications.filter(
    (a) => a.status === "pending" || a.status === "under_review",
  ).length;
  const approvedCount = applications.filter((a) => a.status === "approved").length;
  const rejectedCount = applications.filter((a) => a.status === "rejected").length;

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-applications-title">
            {" "}
            Partner Applications
          </h1>{" "}
          <p className="text-muted-foreground">
            Review and manage partner program applications
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>{" "}
            <ClipboardList className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-applications">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : applications.length}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>{" "}
            <Clock className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-amber-600"
              data-testid="text-pending-applications"
            >
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : pendingCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-green-600"
              data-testid="text-approved-applications"
            >
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : approvedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>{" "}
            <XCircle className="h-4 w-4 text-red-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-red-600"
              data-testid="text-rejected-applications"
            >
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : rejectedCount}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Handshake className="h-5 w-5" /> Application Queue
          </CardTitle>{" "}
          <CardDescription>Review partner applications from the partner</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            {" "}
            <TabsList>
              {" "}
              <TabsTrigger value="pending" data-testid="tab-pending">
                {" "}
                Pending ({pendingCount})
              </TabsTrigger>{" "}
              <TabsTrigger value="approved" data-testid="tab-approved">
                {" "}
                Approved ({approvedCount})
              </TabsTrigger>{" "}
              <TabsTrigger value="rejected" data-testid="tab-rejected">
                {" "}
                Rejected ({rejectedCount})
              </TabsTrigger>{" "}
              <TabsTrigger value="all" data-testid="tab-all">
                {" "}
                All ({applications.length})
              </TabsTrigger>{" "}
            </TabsList>{" "}
            <TabsContent value={activeTab} className="mt-4">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Company</TableHead> <TableHead>Contact</TableHead>{" "}
                    <TableHead>Partner Type</TableHead> <TableHead>Country</TableHead>{" "}
                    <TableHead>Submitted</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead className="w-[80px]">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <TableRow key={i}>
                        {" "}
                        <TableCell>
                          <Skeleton className="h-10 w-40" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-10 w-32" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-24" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-20" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-24" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-6 w-24" />
                        </TableCell>{" "}
                        <TableCell>
                          <Skeleton className="h-8 w-8" />
                        </TableCell>{" "}
                      </TableRow>
                    ))
                  ) : filteredApps.length === 0 ? (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        {" "}
                        No applications in this category
                      </TableCell>{" "}
                    </TableRow>
                  ) : (
                    filteredApps.map((app) => {
                      const statusValue = (app.status as ApplicationReviewStatus) || "pending";
                      const StatusIcon = statusIconMap[app.status] || Clock;
                      const variant = getApplicationReviewBadgeVariant(statusValue);
                      const label = getApplicationReviewLabel(statusValue);
                      return (
                        <TableRow key={app.id} data-testid={`row-application-${app.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <div className="font-medium">{app.companyName}</div>{" "}
                              <div className="text-xs text-muted-foreground">
                                {app.employeeCount} employees
                              </div>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <div className="text-sm">{app.contactName}</div>{" "}
                              <div className="text-xs text-muted-foreground">
                                {app.contactTitle}
                              </div>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline" className="text-xs">
                              {" "}
                              {partnerTypeLabels[app.partnerType]}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-sm">{app.country}</TableCell>{" "}
                          <TableCell className="text-sm">
                            {" "}
                            {format(new Date(app.submittedAt), "MMM d, yyyy")}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant={variant}>
                              {" "}
                              <StatusIcon className="h-3 w-3 mr-1" /> {label}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openDetail(app)}
                              data-testid={`button-review-${app.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </TabsContent>{" "}
          </Tabs>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        {" "}
        <DialogContent className="max-w-3xl max-h-[90vh]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Building2 className="h-5 w-5" /> Application Review: {selectedApp?.companyName}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Review the partner application and update status
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedApp && (
            <ScrollArea className="max-h-[60vh]">
              {" "}
              <div className="space-y-6 p-1">
                {" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <Card>
                    {" "}
                    <CardHeader className="pb-3">
                      {" "}
                      <CardTitle className="text-sm flex items-center gap-2">
                        {" "}
                        <Building2 className="h-4 w-4" /> Company Information
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-2 text-sm">
                      {" "}
                      <div className="flex justify-between">
                        {" "}
                        <span className="text-muted-foreground">Company</span>{" "}
                        <span className="font-medium">{selectedApp.companyName}</span>{" "}
                      </div>{" "}
                      <div className="flex justify-between">
                        {" "}
                        <span className="text-muted-foreground">Website</span>{" "}
                        <a
                          href={selectedApp.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline flex items-center gap-1"
                        >
                          {" "}
                          {selectedApp.website.replace("https://", "")}
                          <Globe className="h-3 w-3" />{" "}
                        </a>{" "}
                      </div>{" "}
                      <div className="flex justify-between">
                        {" "}
                        <span className="text-muted-foreground">Country</span>{" "}
                        <span>{selectedApp.country}</span>{" "}
                      </div>{" "}
                      <div className="flex justify-between">
                        {" "}
                        <span className="text-muted-foreground">Employees</span>{" "}
                        <span>{selectedApp.employeeCount}</span>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card>
                    {" "}
                    <CardHeader className="pb-3">
                      {" "}
                      <CardTitle className="text-sm flex items-center gap-2">
                        {" "}
                        <User className="h-4 w-4" /> Contact Information
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-2 text-sm">
                      {" "}
                      <div className="flex justify-between">
                        {" "}
                        <span className="text-muted-foreground">Name</span>{" "}
                        <span className="font-medium">{selectedApp.contactName}</span>{" "}
                      </div>{" "}
                      <div className="flex justify-between">
                        {" "}
                        <span className="text-muted-foreground">Title</span>{" "}
                        <span>{selectedApp.contactTitle}</span>{" "}
                      </div>{" "}
                      <div className="flex justify-between">
                        {" "}
                        <span className="text-muted-foreground">Email</span>{" "}
                        <a
                          href={`mailto:${selectedApp.contactEmail}`}
                          className="text-primary hover:underline flex items-center gap-1"
                        >
                          {" "}
                          {selectedApp.contactEmail}
                          <Mail className="h-3 w-3" />{" "}
                        </a>{" "}
                      </div>{" "}
                      {selectedApp.contactPhone && (
                        <div className="flex justify-between">
                          {" "}
                          <span className="text-muted-foreground">Phone</span>{" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            {selectedApp.contactPhone}
                            <Phone className="h-3 w-3" />{" "}
                          </span>{" "}
                        </div>
                      )}
                    </CardContent>{" "}
                  </Card>{" "}
                </div>{" "}
                <Card>
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="text-sm flex items-center gap-2">
                      {" "}
                      <Handshake className="h-4 w-4" /> Partnership Details
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <Badge variant="outline">
                        {partnerTypeLabels[selectedApp.partnerType]}
                      </Badge>{" "}
                      <div className="flex flex-wrap gap-1">
                        {" "}
                        {selectedApp.primaryVerticals.map((v) => (
                          <Badge key={v} variant="secondary" className="text-xs">
                            {v}
                          </Badge>
                        ))}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-xs text-muted-foreground">
                        Why they want to partner
                      </Label>{" "}
                      <p className="text-sm mt-1">{selectedApp.whyPartner}</p>{" "}
                    </div>{" "}
                    {selectedApp.experience && (
                      <div>
                        {" "}
                        <Label className="text-xs text-muted-foreground">
                          Relevant Experience
                        </Label>{" "}
                        <p className="text-sm mt-1">{selectedApp.experience}</p>{" "}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="text-sm flex items-center gap-2">
                      {" "}
                      <FileText className="h-4 w-4" /> Review Decision
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <Label htmlFor="status">Status</Label>{" "}
                        <Select value={newStatus} onValueChange={setNewStatus}>
                          {" "}
                          <SelectTrigger id="status" data-testid="select-status">
                            {" "}
                            <SelectValue placeholder="Select status" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="pending">Pending Review</SelectItem>{" "}
                            <SelectItem value="under_review">Under Review</SelectItem>{" "}
                            <SelectItem value="approved">Approved</SelectItem>{" "}
                            <SelectItem value="rejected">Rejected</SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label className="text-muted-foreground">Submitted</Label>{" "}
                        <div className="flex items-center gap-2 text-sm h-9">
                          {" "}
                          <Calendar className="h-4 w-4" />{" "}
                          {format(new Date(selectedApp.submittedAt), "MMM d, yyyy 'at' h:mm a")}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="notes">Review Notes</Label>{" "}
                      <Textarea
                        id="notes"
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Add notes about this application..."
                        rows={3}
                        data-testid="textarea-review-notes"
                      />{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
            </ScrollArea>
          )}
          <DialogFooter className="gap-2">
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsDetailOpen(false)}
              data-testid="button-cancel"
            >
              {" "}
              Cancel
            </Button>{" "}
            {newStatus === "approved" && (
              <Button
                variant="outline"
                onClick={() => {
                  setPartnerForEsign(selectedApp);
                  setEsignModalOpen(true);
                }}
                data-testid="button-send-agreement"
              >
                {" "}
                <Pen className="w-4 h-4 mr-2" /> Send Agreement
              </Button>
            )}
            <Button
              onClick={handleStatusUpdate}
              disabled={updateMutation.isPending}
              data-testid="button-save-review"
            >
              {" "}
              {updateMutation.isPending ? "Saving..." : "Save Review"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {partnerForEsign && (
        <ESignModal
          open={esignModalOpen}
          onOpenChange={setEsignModalOpen}
          documentName={`Partner Agreement - ${partnerForEsign.companyName}`}
          documentContent={PARTNER_AGREEMENT_CONTENT}
          documentTemplateId="partner-master-agreement"
          onSuccess={() => {
            toast({
              title: "Agreement Sent",
              description: `Partnership agreement sent to${partnerForEsign.contactEmail}for signature`,
            });
          }}
        />
      )}
    </div>
  );
}

export default function HalogateAdminPartnerApplications() {
  return <ApplicationsContent showHeader />;
}
