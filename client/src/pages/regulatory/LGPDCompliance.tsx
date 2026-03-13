import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Shield, FileText, AlertTriangle, CheckCircle, Clock, Globe, Loader2, 
  User, Mail, Phone, MapPin, Scale, ArrowRightLeft, FileWarning, 
  ClipboardList, Building2, Gavel, Eye, Trash2, Download, RefreshCw,
  ExternalLink, AlertCircle, ListChecks
} from "lucide-react";

interface LGPDComplianceStatus {
  overallScore: number;
  categories: {
    id: string;
    name: string;
    namePt: string;
    score: number;
    status: 'compliant' | 'partial' | 'non_compliant' | 'not_assessed';
    items: {
      id: string;
      article: string;
      requirement: string;
      requirementPt: string;
      status: 'compliant' | 'partial' | 'non_compliant' | 'not_assessed';
    }[];
  }[];
  lastAssessmentDate: string;
  nextReviewDate: string;
  dpoAssigned: boolean;
  anpdRegistrationStatus: string;
}

interface LGPDLegalBasis {
  id: string;
  code: string;
  name: string;
  namePt: string;
  article: string;
  description: string;
  descriptionPt: string;
}

interface LGPDDataSubjectRight {
  id: string;
  code: string;
  name: string;
  namePt: string;
  article: string;
  slaDays: number;
}

interface LGPDCrossBorderMechanism {
  id: string;
  code: string;
  name: string;
  namePt: string;
  article: string;
  requiresTIA: boolean;
}

interface LGPDTemplates {
  policyTemplates: any[];
  assessmentTemplates: any[];
  totalPolicyTemplates: number;
  totalAssessmentTemplates: number;
}

const statusColors: Record<string, string> = {
  compliant: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  partial: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  non_compliant: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  not_assessed: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

const statusLabels: Record<string, string> = {
  compliant: "Compliant",
  partial: "Partial",
  non_compliant: "Non-Compliant",
  not_assessed: "Not Assessed",
};

const dsarTypes = [
  { value: "confirmacao", label: "Confirmation of Processing", labelPt: "Confirmacao de Tratamento" },
  { value: "acesso", label: "Data Access", labelPt: "Acesso aos Dados" },
  { value: "correcao", label: "Data Rectification", labelPt: "Correcao de Dados" },
  { value: "anonimizacao", label: "Anonymization/Deletion", labelPt: "Anonimizacao/Eliminacao" },
  { value: "portabilidade", label: "Data Portability", labelPt: "Portabilidade" },
  { value: "eliminacao", label: "Deletion", labelPt: "Eliminacao" },
  { value: "informacao_compartilhamento", label: "Sharing Information", labelPt: "Informacao de Compartilhamento" },
  { value: "revogacao", label: "Consent Withdrawal", labelPt: "Revogacao do Consentimento" },
  { value: "oposicao", label: "Opposition", labelPt: "Oposicao ao Tratamento" },
];

export default function LGPDCompliance() {
  const { toast } = useToast();
  const [isDsarDialogOpen, setIsDsarDialogOpen] = useState(false);
  const [isBreachDialogOpen, setIsBreachDialogOpen] = useState(false);
  const [dsarForm, setDsarForm] = useState({
    type: "",
    requesterName: "",
    requesterEmail: "",
    cpf: "",
    description: "",
  });

  const { data: complianceStatus, isLoading: isLoadingCompliance } = useQuery<LGPDComplianceStatus>({
    queryKey: ["/api/lgpd/compliance-status"],
  });

  const { data: legalBases, isLoading: isLoadingLegalBases } = useQuery<{ legalBases: LGPDLegalBasis[]; totalCount: number }>({
    queryKey: ["/api/lgpd/legal-bases"],
  });

  const { data: dataSubjectRights, isLoading: isLoadingRights } = useQuery<{ rights: LGPDDataSubjectRight[]; totalCount: number }>({
    queryKey: ["/api/lgpd/data-subject-rights"],
  });

  const { data: crossBorderMechanisms, isLoading: isLoadingMechanisms } = useQuery<{ mechanisms: LGPDCrossBorderMechanism[]; totalCount: number }>({
    queryKey: ["/api/lgpd/cross-border-mechanisms"],
  });

  const { data: templates, isLoading: isLoadingTemplates } = useQuery<LGPDTemplates>({
    queryKey: ["/api/lgpd/templates"],
  });

  const createDsarMutation = useMutation({
    mutationFn: async (data: typeof dsarForm) => {
      const res = await apiRequest("POST", "/api/lgpd/dsar", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "DSAR Created",
        description: "LGPD data subject request has been submitted successfully.",
      });
      setIsDsarDialogOpen(false);
      setDsarForm({ type: "", requesterName: "", requesterEmail: "", cpf: "", description: "" });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create DSAR",
        variant: "destructive",
      });
    },
  });

  const handleDsarSubmit = () => {
    if (!dsarForm.type || !dsarForm.requesterName || !dsarForm.requesterEmail || !dsarForm.description) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createDsarMutation.mutate(dsarForm);
  };

  const getComplianceColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
    if (score >= 40) return "text-orange-600 dark:text-orange-400";
    return "text-red-600 dark:text-red-400";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-green-600";
    if (score >= 60) return "bg-yellow-600";
    if (score >= 40) return "bg-orange-600";
    return "bg-red-600";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">LGPD Compliance</h1>
          <p className="text-muted-foreground mt-1">
            Lei Geral de Protecao de Dados - Brazilian Data Protection Law
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Dialog open={isDsarDialogOpen} onOpenChange={setIsDsarDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-dsar">
                <ClipboardList className="h-4 w-4 mr-2" />
                New DSAR
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create LGPD Data Subject Request</DialogTitle>
                <DialogDescription>
                  Submit a new data subject access request under LGPD (Art. 18)
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="dsar-type">Request Type *</Label>
                  <Select value={dsarForm.type} onValueChange={(v) => setDsarForm({ ...dsarForm, type: v })}>
                    <SelectTrigger data-testid="select-dsar-type">
                      <SelectValue placeholder="Select request type" />
                    </SelectTrigger>
                    <SelectContent>
                      {dsarTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="requester-name">Requester Name *</Label>
                  <Input 
                    id="requester-name"
                    data-testid="input-requester-name"
                    value={dsarForm.requesterName}
                    onChange={(e) => setDsarForm({ ...dsarForm, requesterName: e.target.value })}
                    placeholder="Full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="requester-email">Email *</Label>
                  <Input 
                    id="requester-email"
                    data-testid="input-requester-email"
                    type="email"
                    value={dsarForm.requesterEmail}
                    onChange={(e) => setDsarForm({ ...dsarForm, requesterEmail: e.target.value })}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF (Optional)</Label>
                  <Input 
                    id="cpf"
                    data-testid="input-cpf"
                    value={dsarForm.cpf}
                    onChange={(e) => setDsarForm({ ...dsarForm, cpf: e.target.value })}
                    placeholder="000.000.000-00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea 
                    id="description"
                    data-testid="input-description"
                    value={dsarForm.description}
                    onChange={(e) => setDsarForm({ ...dsarForm, description: e.target.value })}
                    placeholder="Describe the request details..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDsarDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleDsarSubmit} 
                  disabled={createDsarMutation.isPending}
                  data-testid="button-submit-dsar"
                >
                  {createDsarMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Submit Request
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" data-testid="button-anpd-report" onClick={() => {
            const reportData = {
              title: "LGPD Compliance Report for ANPD",
              generatedAt: new Date().toISOString(),
              overallScore: complianceStatus?.overallScore ?? 0,
              categories: complianceStatus?.categories?.map(c => ({ name: c.name, score: c.score, status: c.status })) ?? [],
              dpoAssigned: complianceStatus?.dpoAssigned ?? false,
              anpdRegistration: complianceStatus?.anpdRegistrationStatus ?? "unknown",
            };
            const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `anpd-compliance-report-${new Date().toISOString().split("T")[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast({ title: "ANPD Report Generated", description: "Compliance report downloaded successfully." });
          }}>
            <FileWarning className="h-4 w-4 mr-2" />
            ANPD Report
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="legal-basis" data-testid="tab-legal-basis">Legal Basis</TabsTrigger>
          <TabsTrigger value="rights" data-testid="tab-rights">Data Subject Rights</TabsTrigger>
          <TabsTrigger value="transfers" data-testid="tab-transfers">Cross-Border Transfers</TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoadingCompliance ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <>
                    <div className={`text-2xl font-bold ${getComplianceColor(complianceStatus?.overallScore || 0)}`} data-testid="text-compliance-score">
                      {complianceStatus?.overallScore || 0}%
                    </div>
                    <Progress 
                      value={complianceStatus?.overallScore || 0} 
                      className="mt-2 h-2"
                    />
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ANPD Status</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoadingCompliance ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <>
                    <Badge 
                      variant="outline" 
                      className={complianceStatus?.anpdRegistrationStatus === 'registered' 
                        ? statusColors.compliant 
                        : statusColors.not_assessed}
                      data-testid="badge-anpd-status"
                    >
                      {complianceStatus?.anpdRegistrationStatus?.replace('_', ' ').toUpperCase() || 'Not Set'}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-2">Registration with ANPD</p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">DPO Assigned</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoadingCompliance ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <>
                    <Badge 
                      variant="outline" 
                      className={complianceStatus?.dpoAssigned ? statusColors.compliant : statusColors.non_compliant}
                      data-testid="badge-dpo-status"
                    >
                      {complianceStatus?.dpoAssigned ? 'Yes' : 'No'}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-2">Encarregado (Art. 41)</p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Templates</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoadingTemplates ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <>
                    <div className="text-2xl font-bold" data-testid="text-template-count">
                      {(templates?.totalPolicyTemplates || 0) + (templates?.totalAssessmentTemplates || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {templates?.totalPolicyTemplates || 0} policies, {templates?.totalAssessmentTemplates || 0} assessments
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ListChecks className="h-5 w-5" />
                Compliance Checklist
              </CardTitle>
              <CardDescription>
                LGPD requirements by category (Lei 13.709/2018)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingCompliance ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {complianceStatus?.categories.map((category) => (
                    <div key={category.id} className="border rounded-md p-4" data-testid={`category-${category.id}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                          <h4 className="font-medium">{category.name}</h4>
                          <p className="text-sm text-muted-foreground">{category.namePt}</p>
                        </div>
                        <Badge variant="outline" className={statusColors[category.status]}>
                          {statusLabels[category.status]}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {category.items.slice(0, 3).map((item) => (
                          <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <div className="flex items-center gap-2">
                              {item.status === 'compliant' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : item.status === 'partial' ? (
                                <Clock className="h-4 w-4 text-yellow-600" />
                              ) : item.status === 'non_compliant' ? (
                                <AlertTriangle className="h-4 w-4 text-red-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-gray-400" />
                              )}
                              <span className="text-muted-foreground">{item.article}</span>
                              <span>{item.requirement}</span>
                            </div>
                          </div>
                        ))}
                        {category.items.length > 3 && (
                          <p className="text-xs text-muted-foreground mt-2">
                            +{category.items.length - 3} more requirements
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="legal-basis" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5" />
                LGPD Legal Bases (Article 7)
              </CardTitle>
              <CardDescription>
                Lawful bases for personal data processing under LGPD
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingLegalBases ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {legalBases?.legalBases.map((basis) => (
                    <div key={basis.id} className="border rounded-md p-4" data-testid={`legal-basis-${basis.code}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Badge variant="outline" className="mb-2">{basis.article}</Badge>
                          <h4 className="font-medium">{basis.name}</h4>
                          <p className="text-sm text-muted-foreground">{basis.namePt}</p>
                        </div>
                        <Scale className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      </div>
                      <p className="text-sm mt-3">{basis.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Data Subject Rights (Articles 17-22)
              </CardTitle>
              <CardDescription>
                Rights of data subjects under LGPD with 15-day response deadline
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingRights ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Right</TableHead>
                      <TableHead>Portuguese</TableHead>
                      <TableHead>Article</TableHead>
                      <TableHead>SLA</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dataSubjectRights?.rights.map((right) => (
                      <TableRow key={right.id} data-testid={`right-${right.code}`}>
                        <TableCell className="font-medium">{right.name}</TableCell>
                        <TableCell className="text-muted-foreground">{right.namePt}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{right.article}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            {right.slaDays} days
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transfers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5" />
                Cross-Border Transfer Mechanisms (Articles 33-36)
              </CardTitle>
              <CardDescription>
                Legal mechanisms for international data transfers under LGPD
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingMechanisms ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {crossBorderMechanisms?.mechanisms.map((mechanism) => (
                    <div key={mechanism.id} className="border rounded-md p-4" data-testid={`mechanism-${mechanism.code}`}>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <Badge variant="outline">{mechanism.article}</Badge>
                        {mechanism.requiresTIA && (
                          <Badge variant="secondary" className="text-xs">TIA Required</Badge>
                        )}
                      </div>
                      <h4 className="font-medium">{mechanism.name}</h4>
                      <p className="text-sm text-muted-foreground">{mechanism.namePt}</p>
                      <div className="flex items-center gap-2 mt-3">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {mechanism.requiresTIA ? 'Transfer Impact Assessment needed' : 'No TIA required'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Policy Templates
                </CardTitle>
                <CardDescription>
                  LGPD-specific policy templates in Portuguese
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingTemplates ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : (
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {templates?.policyTemplates.map((template: any) => (
                        <div 
                          key={template.id} 
                          className="flex items-center justify-between gap-2 p-3 border rounded-md"
                          data-testid={`template-${template.id}`}
                        >
                          <div className="min-w-0">
                            <p className="font-medium truncate">{template.name}</p>
                            <p className="text-xs text-muted-foreground">{template.framework}</p>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => {
                            const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${template.name.toLowerCase().replace(/\s+/g, "-")}.json`;
                            a.click();
                            URL.revokeObjectURL(url);
                            toast({ title: "Template Downloaded", description: `${template.name} downloaded.` });
                          }} data-testid={`button-download-template-${template.id}`}>
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5" />
                  Assessment Templates
                </CardTitle>
                <CardDescription>
                  RIPD, LIA, TIA and other LGPD assessments
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingTemplates ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : (
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {templates?.assessmentTemplates.map((template: any) => (
                        <div 
                          key={template.id} 
                          className="flex items-center justify-between gap-2 p-3 border rounded-md"
                          data-testid={`assessment-${template.id}`}
                        >
                          <div className="min-w-0">
                            <p className="font-medium truncate">{template.name}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <Badge variant="secondary" className="text-xs">{template.estimatedTime}</Badge>
                              <span className="text-xs text-muted-foreground">{template.sections} sections</span>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => {
                            toast({ title: "Opening Assessment", description: `Loading ${template.name} assessment template...` });
                            window.open(`/assessment-hub?template=${template.id}`, "_blank");
                          }} data-testid={`button-open-assessment-${template.id}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
