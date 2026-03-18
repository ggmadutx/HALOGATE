import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  Scale,
  Users,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Globe,
  BookOpen,
  Landmark,
  UserCheck,
  Bell,
  Lock,
  Baby,
  Plane,
  ClipboardCheck,
  FileSearch,
  Download,
  ExternalLink,
  Info,
} from "lucide-react";

interface LegalBasis {
  id: string;
  code: string;
  name: string;
  nameHi: string;
  section: string;
  description: string;
  descriptionHi: string;
  conditions: string[];
  conditionsHi: string[];
  examples: string[];
  examplesHi: string[];
}

interface DataPrincipalRight {
  id: string;
  code: string;
  name: string;
  nameHi: string;
  section: string;
  description: string;
  descriptionHi: string;
  slaDays: number;
  processingSteps: string[];
  processingStepsHi: string[];
  requiredEvidence: string[];
}

interface ChecklistCategory {
  id: string;
  category: string;
  categoryHi: string;
  items: {
    id: string;
    item: string;
    itemHi: string;
    section: string;
    required: boolean;
  }[];
}

interface Template {
  id: string;
  name: string;
  nameHi: string;
  category: string;
  description: string;
  sections?: string[];
}

const legalBasisIcons: Record<string, typeof Shield> = {
  CONSENT: UserCheck,
  CERTAIN_LEGITIMATE_USES: Scale,
  STATE_FUNCTIONS: Landmark,
  LEGAL_OBLIGATION: FileText,
  LEGAL_PROCEEDINGS: Scale,
  EMPLOYMENT: Building2,
  EMERGENCY: AlertTriangle,
  SAFETY_SECURITY: Lock,
};

const rightIcons: Record<string, typeof Shield> = {
  ACCESS: FileSearch,
  CORRECTION: FileText,
  COMPLETION: FileText,
  UPDATE: FileText,
  ERASURE: AlertTriangle,
  GRIEVANCE: Bell,
  NOMINATION: Users,
};

function StatCard({ title, value, subtitle, icon: Icon, gradient }: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: typeof Shield;
  gradient: string;
}) {
  return (
    <Card className="relative overflow-visible">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} rounded-lg opacity-50`} />
      <CardContent className="relative p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground truncate">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
          </div>
          <div className={`p-2 rounded-lg bg-gradient-to-br ${gradient}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DPDPACompliance() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showHindi, setShowHindi] = useState(false);
  const { toast } = useToast();
  const [deployedTemplates, setDeployedTemplates] = useState<Set<string>>(new Set());

  const { data: legalBases, isLoading: loadingBases } = useQuery<LegalBasis[]>({
    queryKey: ["/api/dpdpa/legal-bases"],
  });

  const { data: rights, isLoading: loadingRights } = useQuery<DataPrincipalRight[]>({
    queryKey: ["/api/dpdpa/rights"],
  });

  const { data: checklist, isLoading: loadingChecklist } = useQuery<ChecklistCategory[]>({
    queryKey: ["/api/dpdpa/checklist"],
  });

  const { data: templates, isLoading: loadingTemplates } = useQuery<{ policies: Template[]; assessments: Template[] }>({
    queryKey: ["/api/dpdpa/templates"],
  });

  const isLoading = loadingBases || loadingRights || loadingChecklist || loadingTemplates;

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2" data-testid="text-page-title">
              <Shield className="h-8 w-8 text-orange-500" />
              India DPDPA Compliance
            </h1>
            <p className="text-muted-foreground mt-1">
              Digital Personal Data Protection Act, 2023 compliance management
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHindi(!showHindi)}
              data-testid="button-toggle-language"
            >
              <Globe className="h-4 w-4 mr-1" />
              {showHindi ? "English" : "हिंदी"}
            </Button>
            <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/30">
              DPDPA 2023
            </Badge>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Legal Bases"
            value={legalBases?.length || 0}
            subtitle="Processing grounds"
            icon={Scale}
            gradient="from-orange-500 to-orange-600"
          />
          <StatCard
            title="Data Principal Rights"
            value={rights?.length || 0}
            subtitle="Enforceable rights"
            icon={Users}
            gradient="from-green-500 to-green-600"
          />
          <StatCard
            title="Compliance Items"
            value={checklist?.reduce((acc, cat) => acc + cat.items.length, 0) || 0}
            subtitle="Checklist items"
            icon={ClipboardCheck}
            gradient="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Templates"
            value={(templates?.policies?.length || 0) + (templates?.assessments?.length || 0)}
            subtitle="Policy & assessment"
            icon={FileText}
            gradient="from-purple-500 to-purple-600"
          />
        </div>

        <Card className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-orange-500/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <p className="font-medium text-orange-600 dark:text-orange-400">
                  About DPDPA 2023
                </p>
                <p className="text-sm text-muted-foreground">
                  The Digital Personal Data Protection Act, 2023 is India's comprehensive data protection legislation. 
                  It establishes rights for Data Principals, obligations for Data Fiduciaries, and creates the 
                  Data Protection Board of India (DPBI) as the regulatory authority. Key features include consent-based 
                  processing, 72-hour breach notification, and special provisions for children's data.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-flex" data-testid="tabs-dpdpa">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <Shield className="h-4 w-4 mr-1 hidden sm:inline" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="legal-bases" data-testid="tab-legal-bases">
              <Scale className="h-4 w-4 mr-1 hidden sm:inline" />
              Legal Bases
            </TabsTrigger>
            <TabsTrigger value="rights" data-testid="tab-rights">
              <Users className="h-4 w-4 mr-1 hidden sm:inline" />
              Rights
            </TabsTrigger>
            <TabsTrigger value="checklist" data-testid="tab-checklist">
              <ClipboardCheck className="h-4 w-4 mr-1 hidden sm:inline" />
              Checklist
            </TabsTrigger>
            <TabsTrigger value="templates" data-testid="tab-templates">
              <FileText className="h-4 w-4 mr-1 hidden sm:inline" />
              Templates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Landmark className="h-5 w-5 text-orange-500" />
                    Key Obligations
                  </CardTitle>
                  <CardDescription>Core Data Fiduciary requirements under DPDPA</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { icon: Bell, text: "Provide clear notice before data collection", section: "Section 5" },
                      { icon: UserCheck, text: "Obtain valid consent for processing", section: "Section 6" },
                      { icon: Lock, text: "Implement reasonable security safeguards", section: "Section 8(4)" },
                      { icon: AlertTriangle, text: "Notify breaches to DPBI within 72 hours", section: "Section 8(6)" },
                      { icon: Clock, text: "Retain data only as long as necessary", section: "Section 8(7)" },
                      { icon: Users, text: "Respond to Data Principal requests within 30 days", section: "Section 11-14" },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-2 rounded-lg hover-elevate">
                        <item.icon className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{item.text}</p>
                          <p className="text-xs text-muted-foreground">{item.section}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-purple-500" />
                    Significant Data Fiduciary
                  </CardTitle>
                  <CardDescription>Additional obligations for large data processors</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { text: "Appoint Data Protection Officer based in India", section: "Section 10(2)(a)" },
                      { text: "Appoint independent Data Auditor", section: "Section 10(2)(b)" },
                      { text: "Conduct Data Protection Impact Assessment", section: "Section 10(2)(c)" },
                      { text: "Conduct periodic audits", section: "Section 10(2)(d)" },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-2 rounded-lg border border-purple-500/20 bg-purple-500/5">
                        <CheckCircle2 className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{item.text}</p>
                          <p className="text-xs text-muted-foreground">{item.section}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Baby className="h-5 w-5 text-pink-500" />
                    Children's Data Protection
                  </CardTitle>
                  <CardDescription>Special requirements for processing children's data</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { text: "Obtain verifiable parental consent for children under 18", section: "Section 9(1)" },
                      { text: "No tracking or behavioral monitoring of children", section: "Section 9(2)" },
                      { text: "No targeted advertising directed at children", section: "Section 9(2)" },
                      { text: "Processing must not cause detrimental effect", section: "Section 9(2)" },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-2 rounded-lg border border-pink-500/20 bg-pink-500/5">
                        <AlertTriangle className="h-4 w-4 text-pink-500 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{item.text}</p>
                          <p className="text-xs text-muted-foreground">{item.section}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plane className="h-5 w-5 text-blue-500" />
                    Cross-Border Transfers
                  </CardTitle>
                  <CardDescription>Rules for international data transfers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg border border-blue-500/20 bg-blue-500/5">
                      <p className="text-sm font-medium">Section 16 Requirements</p>
                      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-3 w-3 text-blue-500 mt-1 flex-shrink-0" />
                          Transfers permitted only to countries/territories notified by Central Government
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-3 w-3 text-blue-500 mt-1 flex-shrink-0" />
                          Central Government may restrict transfer of certain data categories
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-3 w-3 text-blue-500 mt-1 flex-shrink-0" />
                          Contractual safeguards required with foreign recipients
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="legal-bases" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {legalBases?.map((basis) => {
                  const Icon = legalBasisIcons[basis.code] || Scale;
                  return (
                    <Card key={basis.id} className="hover-elevate">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="p-2 rounded-lg bg-orange-500/10">
                              <Icon className="h-4 w-4 text-orange-500" />
                            </div>
                            <div>
                              <CardTitle className="text-base">
                                {showHindi ? basis.nameHi : basis.name}
                              </CardTitle>
                              <Badge variant="outline" className="mt-1 text-xs">
                                {basis.section}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-2">
                        <p className="text-sm text-muted-foreground mb-3">
                          {showHindi ? basis.descriptionHi : basis.description}
                        </p>
                        <Accordion type="single" collapsible>
                          <AccordionItem value="conditions" className="border-none">
                            <AccordionTrigger className="text-sm py-2">
                              Conditions ({(showHindi ? basis.conditionsHi : basis.conditions).length})
                            </AccordionTrigger>
                            <AccordionContent>
                              <ul className="space-y-1">
                                {(showHindi ? basis.conditionsHi : basis.conditions).map((condition, idx) => (
                                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                                    {condition}
                                  </li>
                                ))}
                              </ul>
                            </AccordionContent>
                          </AccordionItem>
                          <AccordionItem value="examples" className="border-none">
                            <AccordionTrigger className="text-sm py-2">
                              Examples ({(showHindi ? basis.examplesHi : basis.examples).length})
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="flex flex-wrap gap-1">
                                {(showHindi ? basis.examplesHi : basis.examples).map((example, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {example}
                                  </Badge>
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rights" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {rights?.map((right) => {
                  const Icon = rightIcons[right.code] || Users;
                  return (
                    <Card key={right.id} className="hover-elevate">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <div className="p-2 rounded-lg bg-green-500/10">
                              <Icon className="h-4 w-4 text-green-500" />
                            </div>
                            <div>
                              <CardTitle className="text-base">
                                {showHindi ? right.nameHi : right.name}
                              </CardTitle>
                              <Badge variant="outline" className="mt-1 text-xs">
                                {right.section}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/30">
                              <Clock className="h-3 w-3 mr-1" />
                              {right.slaDays} days SLA
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-2">
                        <p className="text-sm text-muted-foreground mb-3">
                          {showHindi ? right.descriptionHi : right.description}
                        </p>
                        <Accordion type="single" collapsible>
                          <AccordionItem value="steps" className="border-none">
                            <AccordionTrigger className="text-sm py-2">
                              Processing Steps ({(showHindi ? right.processingStepsHi : right.processingSteps).length})
                            </AccordionTrigger>
                            <AccordionContent>
                              <ol className="space-y-1 list-decimal list-inside">
                                {(showHindi ? right.processingStepsHi : right.processingSteps).map((step, idx) => (
                                  <li key={idx} className="text-xs text-muted-foreground">
                                    {step}
                                  </li>
                                ))}
                              </ol>
                            </AccordionContent>
                          </AccordionItem>
                          <AccordionItem value="evidence" className="border-none">
                            <AccordionTrigger className="text-sm py-2">
                              Required Evidence ({right.requiredEvidence.length})
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="flex flex-wrap gap-1">
                                {right.requiredEvidence.map((evidence, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {evidence}
                                  </Badge>
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="checklist" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : (
              <Accordion type="multiple" className="space-y-4">
                {checklist?.map((category) => (
                  <AccordionItem key={category.id} value={category.id} className="border rounded-lg px-4">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="h-4 w-4 text-blue-500" />
                        <span>{showHindi ? category.categoryHi : category.category}</span>
                        <Badge variant="secondary" className="ml-2">
                          {category.items.length} items
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">Status</TableHead>
                            <TableHead>Requirement</TableHead>
                            <TableHead className="w-24">Section</TableHead>
                            <TableHead className="w-24">Required</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {category.items.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell>
                                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                              </TableCell>
                              <TableCell className="text-sm">
                                {showHindi ? item.itemHi : item.item}
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs">
                                  {item.section}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {item.required ? (
                                  <Badge className="bg-red-500/10 text-red-600 border-red-500/30 text-xs">
                                    Required
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-xs">
                                    Conditional
                                  </Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </TabsContent>

          <TabsContent value="templates" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-orange-500" />
                    Policy Templates ({templates?.policies?.length || 0})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {templates?.policies?.map((template) => (
                      <Card key={template.id} className="hover-elevate">
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-sm">
                              {showHindi ? template.nameHi : template.name}
                            </CardTitle>
                            <Badge variant="outline" className="text-xs flex-shrink-0">
                              {template.category}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-2">
                          <p className="text-xs text-muted-foreground mb-3">
                            {template.description}
                          </p>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground">
                              {template.sections?.length || 0} sections
                            </span>
                            <Button variant="ghost" size="sm" onClick={() => { setDeployedTemplates(prev => new Set(prev).add(template.id)); toast({ title: "Template Deployed", description: `${template.name} has been deployed.` }); }}>
                              <Download className="h-3 w-3 mr-1" />
                              {deployedTemplates.has(template.id) ? "Deployed" : "Deploy"}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5 text-purple-500" />
                    Assessment Templates ({templates?.assessments?.length || 0})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {templates?.assessments?.map((template) => (
                      <Card key={template.id} className="hover-elevate">
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-sm">
                              {showHindi ? template.nameHi : template.name}
                            </CardTitle>
                            <Badge variant="outline" className="text-xs flex-shrink-0">
                              {template.category}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-2">
                          <p className="text-xs text-muted-foreground mb-3">
                            {template.description}
                          </p>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground">
                              {template.sections?.length || 0} sections
                            </span>
                            <Button variant="ghost" size="sm" onClick={() => { setDeployedTemplates(prev => new Set(prev).add(template.id)); toast({ title: "Assessment Started", description: `${template.name} assessment initiated.` }); }}>
                              <ExternalLink className="h-3 w-3 mr-1" />
                              {deployedTemplates.has(template.id) ? "In Progress" : "Start"}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
