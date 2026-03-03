import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Scale,
  FileText,
  Users,
  Send,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Building2,
  Shield,
  Link2,
  Database,
  Lock,
  Globe,
  FileCode,
  Wallet,
  ChevronRight,
  Eye,
  Sparkles,
  Landmark,
  Download
} from "lucide-react";
import type { CodeOfConductDraft, CocSection, CocSignatory } from "@shared/schema";

interface DraftWithSections {
  draft: CodeOfConductDraft;
  sections: CocSection[];
}

const statusConfig = {
  draft: { label: "Draft", variant: "secondary" as const, icon: FileText },
  submitted: { label: "Submitted", variant: "default" as const, icon: Send },
  under_review: { label: "Under Review", variant: "default" as const, icon: Clock },
  approved: { label: "Approved", variant: "default" as const, icon: CheckCircle2 },
  rejected: { label: "Rejected", variant: "destructive" as const, icon: AlertTriangle },
};

const signatoryStatusConfig = {
  pending: { label: "Pending", variant: "secondary" as const },
  compliant: { label: "Compliant", variant: "default" as const },
  non_compliant: { label: "Non-Compliant", variant: "destructive" as const },
  suspended: { label: "Suspended", variant: "outline" as const },
};

const MONITORING_BODIES = [
  "Irish Data Protection Commission (DPC)",
  "French CNIL (Commission Nationale de l'Informatique et des Libertés)",
  "German BfDI (Federal Commissioner for Data Protection)",
  "Dutch Autoriteit Persoonsgegevens (AP)",
  "European Data Protection Board (EDPB)",
  "Luxembourg CNPD (Commission Nationale pour la Protection des Données)",
  "Belgian APD (Autorité de protection des données)",
];

export default function GDPRCodeOfConduct() {
  const { toast } = useToast();
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [showSignatoryDialog, setShowSignatoryDialog] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [newSignatory, setNewSignatory] = useState({
    organizationName: "",
    organizationType: "",
    contactName: "",
    contactEmail: "",
  });
  const [selectedMonitoringBody, setSelectedMonitoringBody] = useState("");

  const { data: drafts, isLoading: draftsLoading } = useQuery<CodeOfConductDraft[]>({
    queryKey: ["/api/coc/drafts"],
  });

  const { data: draftDetails, isLoading: detailsLoading } = useQuery<DraftWithSections>({
    queryKey: ["/api/coc/drafts", selectedDraftId],
    enabled: !!selectedDraftId,
  });

  const { data: signatories, isLoading: signatoriesLoading } = useQuery<CocSignatory[]>({
    queryKey: ["/api/coc/signatories", { cocId: selectedDraftId }],
    enabled: !!selectedDraftId,
  });

  const generateDraftMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/coc/drafts/generate", { method: "POST" });
    },
    onSuccess: (data: DraftWithSections) => {
      queryClient.invalidateQueries({ queryKey: ["/api/coc/drafts"] });
      setSelectedDraftId(data.draft.id);
      toast({
        title: "Draft Generated",
        description: "Blockchain Industry GDPR Code of Conduct has been created with all sections.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to generate draft. Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitDraftMutation = useMutation({
    mutationFn: async ({ id, monitoringBody }: { id: string; monitoringBody: string }) => {
      return apiRequest(`/api/coc/drafts/${id}/submit`, {
        method: "POST",
        body: JSON.stringify({ monitoringBody }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/coc/drafts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/coc/drafts", selectedDraftId] });
      setShowSubmitDialog(false);
      toast({
        title: "Draft Submitted",
        description: "Your Code of Conduct has been submitted for review.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to submit draft. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleExportPdf = async (draftId: string) => {
    try {
      const response = await fetch(`/api/coc/drafts/${draftId}/export-pdf`, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to export PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `coc-submission-${draftId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "PDF Exported",
        description: "CNIL submission package has been downloaded.",
      });
    } catch (error: any) {
      toast({
        title: "Export Failed",
        description: error?.message || "Failed to export PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const addSignatoryMutation = useMutation({
    mutationFn: async (data: typeof newSignatory & { cocId: string }) => {
      return apiRequest("/api/coc/signatories", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/coc/signatories"] });
      setShowSignatoryDialog(false);
      setNewSignatory({ organizationName: "", organizationType: "", contactName: "", contactEmail: "" });
      toast({
        title: "Signatory Added",
        description: "The organization has been added as a signatory.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to add signatory. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getSectionIcon = (sectionNumber: string) => {
    const icons: Record<string, typeof Scale> = {
      "1": Building2,
      "2": Users,
      "3": Lock,
      "4": Database,
      "5": Wallet,
      "6": FileCode,
      "7": Globe,
    };
    return icons[sectionNumber] || FileText;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 border-b">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-6 py-16 relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <Scale className="h-8 w-8 text-primary" />
            </div>
            <Badge variant="outline" className="text-xs uppercase tracking-wide">
              GDPR Article 40
            </Badge>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4" data-testid="text-page-title">
            Blockchain Industry Code of Conduct
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mb-6">
            Halogate is leading the creation of the first EU-approved GDPR Code of Conduct 
            specifically designed for blockchain and cryptocurrency organizations. Join us in 
            shaping industry privacy standards.
          </p>
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>Article 40-41 Compliant</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link2 className="h-4 w-4" />
              <span>MiCA Aligned</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Landmark className="h-4 w-4" />
              <span>DPA Submission Ready</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="drafts" data-testid="tab-drafts">Drafts</TabsTrigger>
            <TabsTrigger value="sections" data-testid="tab-sections">Sections</TabsTrigger>
            <TabsTrigger value="signatories" data-testid="tab-signatories">Signatories</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Drafts</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{drafts?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">Code of Conduct documents</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Signatories</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{signatories?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">Organizations enrolled</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {signatories?.length ? 
                      Math.round((signatories.filter(s => s.complianceStatus === "compliant").length / signatories.length) * 100) 
                      : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">Signatories compliant</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scale className="h-5 w-5" />
                  What is a GDPR Code of Conduct?
                </CardTitle>
                <CardDescription>
                  Understanding Article 40 and its benefits for the blockchain industry
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  GDPR Article 40 enables industry associations to develop Codes of Conduct that 
                  provide sector-specific guidance for GDPR compliance. Once approved by a competent 
                  supervisory authority, these codes offer:
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 shrink-0" />
                    <span><strong>Regulatory clarity:</strong> Pre-approved compliance standards specific to blockchain operations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 shrink-0" />
                    <span><strong>Transfer mechanism:</strong> Can serve as appropriate safeguards for cross-border data transfers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 shrink-0" />
                    <span><strong>Reduced enforcement risk:</strong> Demonstrates commitment to privacy excellence</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 shrink-0" />
                    <span><strong>Competitive advantage:</strong> First-mover benefit in establishing industry standards</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Submission Timeline</CardTitle>
                <CardDescription>Progress toward DPA approval</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium text-sm">1</div>
                    <div className="flex-1">
                      <p className="font-medium">Draft Development</p>
                      <p className="text-sm text-muted-foreground">Create industry-specific Code of Conduct</p>
                    </div>
                    <Badge variant="default">Complete</Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary flex items-center justify-center text-primary font-medium text-sm">2</div>
                    <div className="flex-1">
                      <p className="font-medium">Industry Consultation</p>
                      <p className="text-sm text-muted-foreground">Gather feedback from stakeholders</p>
                    </div>
                    <Badge variant="secondary">In Progress</Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium text-sm">3</div>
                    <div className="flex-1">
                      <p className="font-medium">DPA Submission</p>
                      <p className="text-sm text-muted-foreground">Submit to competent supervisory authority</p>
                    </div>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium text-sm">4</div>
                    <div className="flex-1">
                      <p className="font-medium">EDPB Consistency</p>
                      <p className="text-sm text-muted-foreground">Review by European Data Protection Board</p>
                    </div>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium text-sm">5</div>
                    <div className="flex-1">
                      <p className="font-medium">Approval & Registration</p>
                      <p className="text-sm text-muted-foreground">Official EU-wide recognition</p>
                    </div>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                </div>
                <Progress value={35} className="h-2" />
                <p className="text-sm text-muted-foreground text-center">35% complete</p>
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  DPA Engagement Tracker
                </CardTitle>
                <CardDescription>
                  Track interactions with Data Protection Authorities and monitor CoC approval progress
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-2xl font-bold">7</div>
                    <p className="text-xs text-muted-foreground">Priority DPAs</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">15</div>
                    <p className="text-xs text-muted-foreground">Stakeholders</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">3</div>
                    <p className="text-xs text-muted-foreground">Shortlisted</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">CNIL (France)</span>
                    <Badge variant="secondary">Initial Contact</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Bureau Veritas</span>
                    <Badge variant="default">Shortlisted</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">AFNOR Certification</span>
                    <Badge variant="default">Shortlisted</Badge>
                  </div>
                </div>
                <Link href="/halogate-admin/dpa-engagement">
                  <Button className="w-full">
                    View Full Tracker
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="drafts" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Code of Conduct Drafts</h2>
                <p className="text-muted-foreground">Manage your CoC documents</p>
              </div>
              <Button 
                onClick={() => generateDraftMutation.mutate()} 
                disabled={generateDraftMutation.isPending}
                data-testid="button-generate-draft"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {generateDraftMutation.isPending ? "Generating..." : "Generate Blockchain CoC"}
              </Button>
            </div>

            {draftsLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-2/3 mb-2" />
                      <Skeleton className="h-4 w-1/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : drafts?.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Drafts Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Generate your first blockchain-specific GDPR Code of Conduct
                  </p>
                  <Button onClick={() => generateDraftMutation.mutate()} disabled={generateDraftMutation.isPending}>
                    <Plus className="h-4 w-4 mr-2" />
                    Generate Draft
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {drafts?.map((draft) => {
                  const status = statusConfig[draft.status as keyof typeof statusConfig] || statusConfig.draft;
                  const StatusIcon = status.icon;
                  return (
                    <Card 
                      key={draft.id} 
                      className={`cursor-pointer transition-all ${selectedDraftId === draft.id ? 'ring-2 ring-primary' : 'hover-elevate'}`}
                      onClick={() => setSelectedDraftId(draft.id)}
                      data-testid={`card-draft-${draft.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold">{draft.title}</h3>
                              <Badge variant={status.variant}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {status.label}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{draft.frameworkScope}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>Version {draft.version}</span>
                              <span>Created {new Date(draft.createdAt!).toLocaleDateString()}</span>
                              {draft.submissionDate && (
                                <span>Submitted {new Date(draft.submissionDate).toLocaleDateString()}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleExportPdf(draft.id);
                              }}
                              data-testid="button-export-pdf"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Export PDF
                            </Button>
                            {draft.status === "draft" && (
                              <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedDraftId(draft.id);
                                    }}
                                    data-testid="button-submit-draft"
                                  >
                                    <Send className="h-4 w-4 mr-2" />
                                    Submit
                                  </Button>
                                </DialogTrigger>
                                <DialogContent onClick={(e) => e.stopPropagation()}>
                                  <DialogHeader>
                                    <DialogTitle>Submit Code of Conduct</DialogTitle>
                                    <DialogDescription>
                                      Submit your draft to a monitoring body for review and approval.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                      <Label>Monitoring Body</Label>
                                      <Select value={selectedMonitoringBody} onValueChange={setSelectedMonitoringBody}>
                                        <SelectTrigger data-testid="select-monitoring-body">
                                          <SelectValue placeholder="Select a supervisory authority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {MONITORING_BODIES.map((body) => (
                                            <SelectItem key={body} value={body}>{body}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>
                                  <DialogFooter>
                                    <DialogClose asChild>
                                      <Button variant="outline">Cancel</Button>
                                    </DialogClose>
                                    <Button
                                      onClick={() => submitDraftMutation.mutate({
                                        id: draft.id,
                                        monitoringBody: selectedMonitoringBody
                                      })}
                                      disabled={!selectedMonitoringBody || submitDraftMutation.isPending}
                                      data-testid="button-confirm-submit"
                                    >
                                      {submitDraftMutation.isPending ? "Submitting..." : "Submit for Review"}
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            )}
                            <Button variant="ghost" size="sm" data-testid="button-view-draft">
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Button>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sections" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Code of Conduct Sections</h2>
              <p className="text-muted-foreground">
                {selectedDraftId ? "Review and edit the sections of your Code of Conduct" : "Select a draft to view its sections"}
              </p>
            </div>

            {!selectedDraftId ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Select a Draft</h3>
                  <p className="text-muted-foreground">
                    Choose a draft from the Drafts tab to view its sections
                  </p>
                </CardContent>
              </Card>
            ) : detailsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-2/3 mb-2" />
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Accordion type="single" collapsible className="space-y-4">
                {draftDetails?.sections?.map((section) => {
                  const SectionIcon = getSectionIcon(section.sectionNumber);
                  return (
                    <AccordionItem 
                      key={section.id} 
                      value={section.id}
                      className="border rounded-lg bg-card"
                      data-testid={`section-${section.sectionNumber}`}
                    >
                      <AccordionTrigger className="px-6 py-4 hover:no-underline">
                        <div className="flex items-center gap-4 text-left">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <SectionIcon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold">
                              Section {section.sectionNumber}: {section.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {(section.requirements as any[])?.length || 0} requirements
                            </p>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <div className="space-y-6 pt-4">
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <p className="whitespace-pre-wrap text-muted-foreground">{section.content}</p>
                          </div>
                          
                          {(section.requirements as any[])?.length > 0 && (
                            <div className="space-y-4">
                              <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                                Requirements
                              </h4>
                              <div className="space-y-3">
                                {(section.requirements as any[])?.map((req: any, idx: number) => (
                                  <Card key={req.id} className="bg-muted/50">
                                    <CardContent className="p-4">
                                      <div className="flex items-start gap-3">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${req.mandatory ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20 text-muted-foreground'}`}>
                                          <span className="text-xs font-medium">{idx + 1}</span>
                                        </div>
                                        <div className="flex-1 space-y-2">
                                          <div className="flex items-start justify-between gap-2">
                                            <p className="font-medium text-sm">{req.description}</p>
                                            <Badge variant={req.mandatory ? "default" : "outline"} className="shrink-0">
                                              {req.mandatory ? "Mandatory" : "Recommended"}
                                            </Badge>
                                          </div>
                                          {req.implementationGuidance && (
                                            <p className="text-sm text-muted-foreground">
                                              <span className="font-medium">Guidance:</span> {req.implementationGuidance}
                                            </p>
                                          )}
                                          {req.evidenceRequirements?.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-2">
                                              {req.evidenceRequirements.map((ev: string, i: number) => (
                                                <Badge key={i} variant="outline" className="text-xs">
                                                  {ev}
                                                </Badge>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            )}
          </TabsContent>

          <TabsContent value="signatories" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Signatories</h2>
                <p className="text-muted-foreground">Organizations committed to the Code of Conduct</p>
              </div>
              <Dialog open={showSignatoryDialog} onOpenChange={setShowSignatoryDialog}>
                <DialogTrigger asChild>
                  <Button disabled={!selectedDraftId} data-testid="button-add-signatory">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Signatory
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Signatory</DialogTitle>
                    <DialogDescription>
                      Add an organization as a signatory to the Code of Conduct.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="orgName">Organization Name</Label>
                      <Input
                        id="orgName"
                        value={newSignatory.organizationName}
                        onChange={(e) => setNewSignatory({ ...newSignatory, organizationName: e.target.value })}
                        placeholder="Enter organization name"
                        data-testid="input-org-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="orgType">Organization Type</Label>
                      <Select 
                        value={newSignatory.organizationType} 
                        onValueChange={(v) => setNewSignatory({ ...newSignatory, organizationType: v })}
                      >
                        <SelectTrigger data-testid="select-org-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="crypto_exchange">Crypto Exchange</SelectItem>
                          <SelectItem value="defi_protocol">DeFi Protocol</SelectItem>
                          <SelectItem value="nft_platform">NFT Platform</SelectItem>
                          <SelectItem value="dao">DAO</SelectItem>
                          <SelectItem value="wallet_provider">Wallet Provider</SelectItem>
                          <SelectItem value="infrastructure">Infrastructure Provider</SelectItem>
                          <SelectItem value="stablecoin_issuer">Stablecoin Issuer</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactName">Contact Name</Label>
                      <Input
                        id="contactName"
                        value={newSignatory.contactName}
                        onChange={(e) => setNewSignatory({ ...newSignatory, contactName: e.target.value })}
                        placeholder="Primary contact person"
                        data-testid="input-contact-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={newSignatory.contactEmail}
                        onChange={(e) => setNewSignatory({ ...newSignatory, contactEmail: e.target.value })}
                        placeholder="contact@example.com"
                        data-testid="input-contact-email"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button 
                      onClick={() => {
                        if (selectedDraftId) {
                          addSignatoryMutation.mutate({ ...newSignatory, cocId: selectedDraftId });
                        }
                      }}
                      disabled={!newSignatory.organizationName || addSignatoryMutation.isPending}
                      data-testid="button-confirm-add-signatory"
                    >
                      {addSignatoryMutation.isPending ? "Adding..." : "Add Signatory"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {!selectedDraftId ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Select a Draft</h3>
                  <p className="text-muted-foreground">
                    Choose a draft from the Drafts tab to manage its signatories
                  </p>
                </CardContent>
              </Card>
            ) : signatoriesLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-2/3 mb-2" />
                      <Skeleton className="h-4 w-1/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : signatories?.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Signatories Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Add organizations that have committed to the Code of Conduct
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {signatories?.map((signatory) => {
                  const status = signatoryStatusConfig[signatory.complianceStatus as keyof typeof signatoryStatusConfig] || signatoryStatusConfig.pending;
                  return (
                    <Card key={signatory.id} data-testid={`card-signatory-${signatory.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                        <h3 className="font-semibold mb-1">{signatory.organizationName}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{signatory.organizationType || "Organization"}</p>
                        {signatory.contactEmail && (
                          <p className="text-xs text-muted-foreground">{signatory.contactEmail}</p>
                        )}
                        {signatory.signedAt && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Signed: {new Date(signatory.signedAt).toLocaleDateString()}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
