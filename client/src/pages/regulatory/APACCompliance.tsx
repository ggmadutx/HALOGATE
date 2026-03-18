import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Globe,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Building2,
  Scale,
  Users,
  ArrowRight,
  ExternalLink,
  Flag,
  Landmark,
  BookOpen,
  ChevronRight,
  Send
} from "lucide-react";

type APACRegulation = 'pipl' | 'pdpa_sg' | 'appi' | 'privacy_act_au' | 'pdpa_th';

interface RegulationInfo {
  code: APACRegulation;
  name: string;
  localName: string;
  country: string;
  countryCode: string;
  effectiveDate: string;
  regulator: string;
  regulatorLocal: string;
  website: string;
  currency: string;
  maxFine: string;
}

interface LegalBasis {
  id: string;
  regulation: APACRegulation;
  code: string;
  name: string;
  localName: string;
  article: string;
  description: string;
  localDescription: string;
  conditions: string[];
  examples: string[];
}

interface DataSubjectRight {
  id: string;
  regulation: APACRegulation;
  code: string;
  name: string;
  localName: string;
  article: string;
  description: string;
  localDescription: string;
  slaDays: number;
  processingSteps: string[];
  requiredEvidence: string[];
}

const REGULATION_FLAGS: Record<APACRegulation, string> = {
  pipl: 'CN',
  pdpa_sg: 'SG',
  appi: 'JP',
  privacy_act_au: 'AU',
  pdpa_th: 'TH'
};

const REGULATION_DISPLAY: Record<APACRegulation, { name: string; country: string }> = {
  pipl: { name: 'PIPL', country: 'China' },
  pdpa_sg: { name: 'PDPA', country: 'Singapore' },
  appi: { name: 'APPI', country: 'Japan' },
  privacy_act_au: { name: 'Privacy Act', country: 'Australia' },
  pdpa_th: { name: 'PDPA', country: 'Thailand' }
};

export default function APACCompliance() {
  const { toast } = useToast();
  const [selectedRegulation, setSelectedRegulation] = useState<APACRegulation>('pipl');
  const [dsarDialogOpen, setDsarDialogOpen] = useState(false);
  const [dsarForm, setDsarForm] = useState({
    type: '',
    requesterName: '',
    requesterEmail: '',
    nationalId: '',
    description: ''
  });

  const { data: regulations } = useQuery<{ code: APACRegulation; name: string; country: string }[]>({
    queryKey: ['/api/apac/regulations']
  });

  const { data: regulationInfo } = useQuery<RegulationInfo>({
    queryKey: ['/api/apac/regulation-info', selectedRegulation],
    enabled: !!selectedRegulation
  });

  const { data: legalBases } = useQuery<LegalBasis[]>({
    queryKey: ['/api/apac/legal-bases', selectedRegulation],
    enabled: !!selectedRegulation
  });

  const { data: dataSubjectRights } = useQuery<DataSubjectRight[]>({
    queryKey: ['/api/apac/rights', selectedRegulation],
    enabled: !!selectedRegulation
  });

  const { data: complianceChecklist } = useQuery<{ id: string; name: string; required: boolean }[]>({
    queryKey: ['/api/apac/checklist', selectedRegulation],
    enabled: !!selectedRegulation
  });

  const { data: templates } = useQuery<any[]>({
    queryKey: ['/api/apac/templates', selectedRegulation],
    enabled: !!selectedRegulation
  });

  const dsarMutation = useMutation({
    mutationFn: async (data: typeof dsarForm) => {
      return apiRequest("POST", `/api/apac/dsar/${selectedRegulation}`, data);
    },
    onSuccess: () => {
      toast({ title: "DSAR Created", description: "Data subject request has been submitted successfully." });
      setDsarDialogOpen(false);
      setDsarForm({ type: '', requesterName: '', requesterEmail: '', nationalId: '', description: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/dsar'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error?.message || "Failed to create DSAR request.", variant: "destructive" });
    }
  });

  const handleDsarSubmit = () => {
    if (!dsarForm.type || !dsarForm.requesterName || !dsarForm.requesterEmail || !dsarForm.description) {
      toast({ title: "Missing fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    dsarMutation.mutate(dsarForm);
  };

  const getCountryFlag = (code: string) => {
    const flags: Record<string, string> = {
      'CN': 'China',
      'SG': 'Singapore',
      'JP': 'Japan',
      'AU': 'Australia',
      'TH': 'Thailand'
    };
    return flags[code] || code;
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-apac-title">APAC Regional Compliance</h1>
          <p className="text-muted-foreground">
            Manage compliance across Asia-Pacific privacy regulations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedRegulation} onValueChange={(v) => setSelectedRegulation(v as APACRegulation)}>
            <SelectTrigger className="w-[200px]" data-testid="select-regulation">
              <SelectValue placeholder="Select regulation" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pipl" data-testid="option-pipl">PIPL - China</SelectItem>
              <SelectItem value="pdpa_sg" data-testid="option-pdpa-sg">PDPA - Singapore</SelectItem>
              <SelectItem value="appi" data-testid="option-appi">APPI - Japan</SelectItem>
              <SelectItem value="privacy_act_au" data-testid="option-privacy-act-au">Privacy Act - Australia</SelectItem>
              <SelectItem value="pdpa_th" data-testid="option-pdpa-th">PDPA - Thailand</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={dsarDialogOpen} onOpenChange={setDsarDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-dsar">
                <Send className="h-4 w-4 mr-2" />
                New DSAR
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create APAC DSAR</DialogTitle>
                <DialogDescription>
                  Submit a data subject request under {REGULATION_DISPLAY[selectedRegulation]?.name} ({REGULATION_DISPLAY[selectedRegulation]?.country})
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Request Type</Label>
                  <Select value={dsarForm.type} onValueChange={(v) => setDsarForm(f => ({ ...f, type: v }))}>
                    <SelectTrigger data-testid="select-dsar-type">
                      <SelectValue placeholder="Select request type" />
                    </SelectTrigger>
                    <SelectContent>
                      {dataSubjectRights?.map(right => (
                        <SelectItem key={right.code} value={right.code} data-testid={`option-dsar-${right.code}`}>
                          {right.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Requester Name</Label>
                  <Input
                    value={dsarForm.requesterName}
                    onChange={(e) => setDsarForm(f => ({ ...f, requesterName: e.target.value }))}
                    placeholder="Full name"
                    data-testid="input-dsar-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={dsarForm.requesterEmail}
                    onChange={(e) => setDsarForm(f => ({ ...f, requesterEmail: e.target.value }))}
                    placeholder="email@example.com"
                    data-testid="input-dsar-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label>National ID (Optional)</Label>
                  <Input
                    value={dsarForm.nationalId}
                    onChange={(e) => setDsarForm(f => ({ ...f, nationalId: e.target.value }))}
                    placeholder="Government ID number"
                    data-testid="input-dsar-national-id"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={dsarForm.description}
                    onChange={(e) => setDsarForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Describe your request..."
                    rows={3}
                    data-testid="textarea-dsar-description"
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleDsarSubmit}
                  disabled={dsarMutation.isPending}
                  data-testid="button-submit-dsar"
                >
                  {dsarMutation.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Regulation Overview Card */}
      {regulationInfo && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <Landmark className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="flex items-center gap-2" data-testid="text-regulation-name">
                    {regulationInfo.name}
                    <Badge variant="outline">{regulationInfo.country}</Badge>
                  </CardTitle>
                  <CardDescription>{regulationInfo.localName}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>Effective: {regulationInfo.effectiveDate}</span>
                </div>
                <a 
                  href={regulationInfo.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Regulator Website</span>
                </a>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 rounded-md bg-muted/50">
                <div className="text-sm text-muted-foreground">Regulator</div>
                <div className="font-medium">{regulationInfo.regulator}</div>
                <div className="text-xs text-muted-foreground">{regulationInfo.regulatorLocal}</div>
              </div>
              <div className="p-3 rounded-md bg-muted/50">
                <div className="text-sm text-muted-foreground">Maximum Fine</div>
                <div className="font-medium text-destructive">{regulationInfo.maxFine}</div>
              </div>
              <div className="p-3 rounded-md bg-muted/50">
                <div className="text-sm text-muted-foreground">Breach Notification</div>
                <div className="font-medium">72 hours</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue="legal-bases" className="space-y-4">
        <TabsList>
          <TabsTrigger value="legal-bases" data-testid="tab-legal-bases">
            <Scale className="h-4 w-4 mr-2" />
            Legal Bases
          </TabsTrigger>
          <TabsTrigger value="rights" data-testid="tab-rights">
            <Users className="h-4 w-4 mr-2" />
            Data Subject Rights
          </TabsTrigger>
          <TabsTrigger value="checklist" data-testid="tab-checklist">
            <CheckCircle className="h-4 w-4 mr-2" />
            Compliance Checklist
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            <FileText className="h-4 w-4 mr-2" />
            Templates
          </TabsTrigger>
        </TabsList>

        {/* Legal Bases Tab */}
        <TabsContent value="legal-bases">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5" />
                Legal Bases for Processing
              </CardTitle>
              <CardDescription>
                Valid legal grounds for processing personal data under {REGULATION_DISPLAY[selectedRegulation]?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  {legalBases?.map((basis, index) => (
                    <div key={basis.id} className="p-4 rounded-lg border">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">{basis.article}</Badge>
                            <h4 className="font-medium">{basis.name}</h4>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{basis.localName}</p>
                          <p className="text-sm mb-3">{basis.description}</p>
                          {basis.conditions.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-xs font-medium text-muted-foreground">Conditions:</span>
                              <ul className="text-xs text-muted-foreground list-disc list-inside">
                                {basis.conditions.map((c, i) => (
                                  <li key={i}>{c}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <Badge variant="secondary">{basis.code}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Subject Rights Tab */}
        <TabsContent value="rights">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Data Subject Rights
              </CardTitle>
              <CardDescription>
                Individual rights under {REGULATION_DISPLAY[selectedRegulation]?.name} with SLA requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  {dataSubjectRights?.map((right) => (
                    <div key={right.id} className="p-4 rounded-lg border">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">{right.article}</Badge>
                            <h4 className="font-medium">{right.name}</h4>
                            <Badge variant="secondary" className="ml-auto">{right.slaDays} days</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{right.localName}</p>
                          <p className="text-sm mb-3">{right.description}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="font-medium text-muted-foreground">Processing Steps:</span>
                              <ol className="list-decimal list-inside mt-1 space-y-0.5 text-muted-foreground">
                                {right.processingSteps.map((step, i) => (
                                  <li key={i}>{step}</li>
                                ))}
                              </ol>
                            </div>
                            <div>
                              <span className="font-medium text-muted-foreground">Required Evidence:</span>
                              <ul className="list-disc list-inside mt-1 space-y-0.5 text-muted-foreground">
                                {right.requiredEvidence.map((ev, i) => (
                                  <li key={i}>{ev}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Checklist Tab */}
        <TabsContent value="checklist">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Compliance Checklist
              </CardTitle>
              <CardDescription>
                Essential compliance requirements for {REGULATION_DISPLAY[selectedRegulation]?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {complianceChecklist?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.required && <Badge variant="destructive">Required</Badge>}
                      <Button variant="outline" size="sm" data-testid={`button-start-${item.id}`} onClick={() => toast({ title: "Compliance Check Started", description: `${item.name} compliance assessment initiated.` })}>
                        Start
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Policy &amp; Assessment Templates
              </CardTitle>
              <CardDescription>
                Ready-to-use templates for {REGULATION_DISPLAY[selectedRegulation]?.name} compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates?.map((template: any) => (
                  <div key={template.id} className="p-4 rounded-lg border hover-elevate">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{template.name}</h4>
                        <p className="text-sm text-muted-foreground truncate">{template.localName}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">{template.category}</Badge>
                          <Badge variant="secondary" className="text-xs">{template.language}</Badge>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="w-full mt-3" data-testid={`button-use-${template.id}`} onClick={() => toast({ title: "Template Applied", description: `${template.name} template loaded.` })}>
                      Use Template
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-blue-500/10 flex items-center justify-center">
                <Globe className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">5</div>
                <div className="text-sm text-muted-foreground">APAC Regulations</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-green-500/10 flex items-center justify-center">
                <Scale className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{legalBases?.length || 0}</div>
                <div className="text-sm text-muted-foreground">Legal Bases</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-purple-500/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{dataSubjectRights?.length || 0}</div>
                <div className="text-sm text-muted-foreground">Data Subject Rights</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-amber-500/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{templates?.length || 0}</div>
                <div className="text-sm text-muted-foreground">Templates</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
