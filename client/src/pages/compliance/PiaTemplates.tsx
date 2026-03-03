import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { FileSearch, Clock, Layers, Users, Wand2, ArrowRight, ArrowLeft, CheckCircle2, AlertTriangle, ShieldAlert, Shield, Eye, ChevronRight, Scale, Globe, Brain, Search, Building2, Star } from "lucide-react";

interface Template {
  id: string;
  name: string;
  framework: string;
  sections: number;
  estimatedTime: string;
  complexity: "low" | "medium" | "high";
  description: string;
  useCount: number;
  category: string;
  sectionsList: string[];
  regulatoryAlignment: string[];
  jurisdiction?: string;
  industry?: string;
}

interface TemplatesResponse {
  templates: Template[];
  total: number;
  allTotal: number;
}

const complexityColors: Record<string, string> = {
  low: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  high: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

const riskLevelConfig = {
  low: { label: "Low Risk", color: "bg-green-500", textColor: "text-green-600 dark:text-green-400", recommendation: "Quick Privacy Screening recommended" },
  medium: { label: "Medium Risk", color: "bg-yellow-500", textColor: "text-yellow-600 dark:text-yellow-400", recommendation: "Standard PIA recommended" },
  high: { label: "High Risk", color: "bg-orange-500", textColor: "text-orange-600 dark:text-orange-400", recommendation: "Full DPIA recommended" },
  very_high: { label: "Very High Risk - DPIA Required", color: "bg-red-500", textColor: "text-red-600 dark:text-red-400", recommendation: "GDPR DPIA with SA consultation required" },
};

const categoryIcons: Record<string, typeof FileSearch> = {
  "Core Privacy Assessments": Shield,
  "Jurisdiction-Specific Assessments": Globe,
  "Industry-Specific Assessments": Building2,
  "AI & Technology Assessments": Brain,
  "Third-Party & Vendor Assessments": Users,
};

export default function PiaTemplates() {
  const [, navigate] = useLocation();
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [complexityFilter, setComplexityFilter] = useState<string>("all");

  const [wizardData, setWizardData] = useState({
    processingType: "",
    dataTypes: [] as string[],
    scale: "",
    highRiskIndicators: [] as string[],
  });

  const { data: templatesData, isLoading } = useQuery<TemplatesResponse>({
    queryKey: ['/api/template-library/assessments'],
  });

  const { data: categoriesData } = useQuery<Record<string, { count: number; avgTime: number }>>({
    queryKey: ['/api/template-library/assessments/categories'],
  });

  const templates = templatesData?.templates || [];
  const categories = Object.keys(categoriesData || {});

  const filteredTemplates = templates.filter(t => {
    if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
    if (complexityFilter !== "all" && t.complexity !== complexityFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.framework.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const resetWizard = () => {
    setWizardStep(1);
    setWizardData({
      processingType: "",
      dataTypes: [],
      scale: "",
      highRiskIndicators: [],
    });
  };

  const calculateRiskLevel = (): keyof typeof riskLevelConfig => {
    let score = 0;

    if (wizardData.processingType === "new_system") score += 2;
    else if (wizardData.processingType === "change_existing") score += 1;
    else if (wizardData.processingType === "vendor") score += 1;

    const sensitiveDataTypes = ["sensitive", "biometric", "health", "children"];
    const hasSensitiveData = wizardData.dataTypes.some(d => sensitiveDataTypes.includes(d));
    if (hasSensitiveData) score += 3;
    score += Math.min(wizardData.dataTypes.length, 3);

    if (wizardData.scale === "100000+") score += 4;
    else if (wizardData.scale === "10000-100000") score += 2;
    else if (wizardData.scale === "1000-10000") score += 1;

    score += wizardData.highRiskIndicators.length * 2;

    if (score <= 3) return "low";
    if (score <= 6) return "medium";
    if (score <= 10) return "high";
    return "very_high";
  };

  const getRecommendedTemplate = (): Template | undefined => {
    const riskLevel = calculateRiskLevel();
    if (riskLevel === "low") return templates.find(t => t.id === "pia-quick" || t.complexity === "low");
    if (riskLevel === "medium") return templates.find(t => t.id === "pia-standard" || t.category === "Core Privacy Assessments");
    if (riskLevel === "high") {
      if (wizardData.highRiskIndicators.includes("automated_decisions")) {
        return templates.find(t => t.id === "ai-risk-classification" || t.category === "AI & Technology Assessments");
      }
      return templates.find(t => t.id === "dpia-gdpr" || t.framework.includes("GDPR"));
    }
    return templates.find(t => t.id === "dpia-high-risk" || t.complexity === "high");
  };

  const handleUseTemplate = (templateId: string) => {
    if (templateId.startsWith("dpia") || templateId.includes("dpia")) {
      navigate("/dpia");
    } else {
      navigate("/pia");
    }
  };

  const toggleDataType = (type: string) => {
    setWizardData(prev => ({
      ...prev,
      dataTypes: prev.dataTypes.includes(type)
        ? prev.dataTypes.filter(t => t !== type)
        : [...prev.dataTypes, type],
    }));
  };

  const toggleHighRiskIndicator = (indicator: string) => {
    setWizardData(prev => ({
      ...prev,
      highRiskIndicators: prev.highRiskIndicators.includes(indicator)
        ? prev.highRiskIndicators.filter(i => i !== indicator)
        : [...prev.highRiskIndicators, indicator],
    }));
  };

  const canProceed = () => {
    switch (wizardStep) {
      case 1: return !!wizardData.processingType;
      case 2: return wizardData.dataTypes.length > 0;
      case 3: return !!wizardData.scale;
      case 4: return true;
      default: return false;
    }
  };

  const recommendedTemplate = getRecommendedTemplate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">PIA/DPIA Template Library</h1>
          <p className="text-muted-foreground">
            {templatesData?.allTotal || 0} pre-built assessment templates with guided threshold wizard
          </p>
        </div>
        <Dialog open={wizardOpen} onOpenChange={(open) => { setWizardOpen(open); if (!open) resetWizard(); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-assessment-wizard">
              <Wand2 className="h-4 w-4 mr-2" />
              Start Assessment Wizard
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Privacy Assessment Threshold Wizard</DialogTitle>
              <DialogDescription>Answer a few questions to determine the right assessment type</DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <div className="flex items-center gap-2 mb-6">
                <Progress value={(wizardStep / 5) * 100} className="flex-1" />
                <span className="text-sm text-muted-foreground">Step {wizardStep} of 5</span>
              </div>

              {wizardStep === 1 && (
                <div className="space-y-4" data-testid="wizard-step-1">
                  <h3 className="font-semibold">What type of processing activity is this?</h3>
                  <RadioGroup
                    value={wizardData.processingType}
                    onValueChange={(value) => setWizardData(prev => ({ ...prev, processingType: value }))}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-3 p-3 border rounded-md hover-elevate cursor-pointer">
                      <RadioGroupItem value="new_system" id="new_system" data-testid="radio-new-system" />
                      <Label htmlFor="new_system" className="flex-1 cursor-pointer">
                        <div className="font-medium">New System or Project</div>
                        <div className="text-sm text-muted-foreground">Launching a new product, feature, or data processing system</div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 border rounded-md hover-elevate cursor-pointer">
                      <RadioGroupItem value="change_existing" id="change_existing" data-testid="radio-change-existing" />
                      <Label htmlFor="change_existing" className="flex-1 cursor-pointer">
                        <div className="font-medium">Change to Existing System</div>
                        <div className="text-sm text-muted-foreground">Modifying how an existing system processes personal data</div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 border rounded-md hover-elevate cursor-pointer">
                      <RadioGroupItem value="vendor" id="vendor" data-testid="radio-vendor" />
                      <Label htmlFor="vendor" className="flex-1 cursor-pointer">
                        <div className="font-medium">Vendor Onboarding</div>
                        <div className="text-sm text-muted-foreground">Engaging a third-party vendor who will process personal data</div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-4" data-testid="wizard-step-2">
                  <h3 className="font-semibold">What types of data will be processed?</h3>
                  <p className="text-sm text-muted-foreground">Select all that apply</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: "pii", label: "Personal Identifiable Information (PII)", icon: Users },
                      { id: "sensitive", label: "Sensitive Personal Data", icon: ShieldAlert },
                      { id: "biometric", label: "Biometric Data", icon: Eye },
                      { id: "health", label: "Health Data", icon: Shield },
                      { id: "financial", label: "Financial Data", icon: Scale },
                      { id: "children", label: "Children's Data", icon: Users },
                    ].map(item => (
                      <div
                        key={item.id}
                        className={`flex items-center space-x-3 p-3 border rounded-md cursor-pointer transition-colors ${
                          wizardData.dataTypes.includes(item.id) ? "bg-primary/10 border-primary" : "hover-elevate"
                        }`}
                        onClick={() => toggleDataType(item.id)}
                      >
                        <Checkbox
                          checked={wizardData.dataTypes.includes(item.id)}
                          onCheckedChange={() => toggleDataType(item.id)}
                          data-testid={`checkbox-data-${item.id}`}
                        />
                        <item.icon className="h-4 w-4 text-muted-foreground" />
                        <Label className="cursor-pointer text-sm">{item.label}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-4" data-testid="wizard-step-3">
                  <h3 className="font-semibold">How many data subjects will be affected?</h3>
                  <RadioGroup
                    value={wizardData.scale}
                    onValueChange={(value) => setWizardData(prev => ({ ...prev, scale: value }))}
                    className="space-y-3"
                  >
                    {[
                      { value: "<1000", label: "Less than 1,000", description: "Small-scale processing" },
                      { value: "1000-10000", label: "1,000 - 10,000", description: "Medium-scale processing" },
                      { value: "10000-100000", label: "10,000 - 100,000", description: "Large-scale processing" },
                      { value: "100000+", label: "100,000+", description: "Very large-scale processing" },
                    ].map(item => (
                      <div key={item.value} className="flex items-center space-x-3 p-3 border rounded-md hover-elevate cursor-pointer">
                        <RadioGroupItem value={item.value} id={`scale-${item.value}`} data-testid={`radio-scale-${item.value}`} />
                        <Label htmlFor={`scale-${item.value}`} className="flex-1 cursor-pointer">
                          <div className="font-medium">{item.label}</div>
                          <div className="text-sm text-muted-foreground">{item.description}</div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              )}

              {wizardStep === 4 && (
                <div className="space-y-4" data-testid="wizard-step-4">
                  <h3 className="font-semibold">Are any high-risk indicators present?</h3>
                  <p className="text-sm text-muted-foreground">Select all that apply (if any)</p>
                  <div className="space-y-3">
                    {[
                      { id: "automated_decisions", label: "Automated Decision-Making", description: "Decisions with legal/significant effects made without human intervention", icon: Brain },
                      { id: "systematic_monitoring", label: "Systematic Monitoring", description: "Regular and systematic monitoring of data subjects", icon: Eye },
                      { id: "vulnerable_subjects", label: "Vulnerable Data Subjects", description: "Processing data of children, elderly, employees, or patients", icon: Shield },
                      { id: "cross_border", label: "Cross-Border Transfers", description: "Transferring data outside the EEA or to third countries", icon: Globe },
                    ].map(item => (
                      <div
                        key={item.id}
                        className={`flex items-center space-x-3 p-3 border rounded-md cursor-pointer transition-colors ${
                          wizardData.highRiskIndicators.includes(item.id) ? "bg-destructive/10 border-destructive" : "hover-elevate"
                        }`}
                        onClick={() => toggleHighRiskIndicator(item.id)}
                      >
                        <Checkbox
                          checked={wizardData.highRiskIndicators.includes(item.id)}
                          onCheckedChange={() => toggleHighRiskIndicator(item.id)}
                          data-testid={`checkbox-risk-${item.id}`}
                        />
                        <item.icon className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1">
                          <Label className="cursor-pointer font-medium">{item.label}</Label>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 5 && (
                <div className="space-y-6" data-testid="wizard-step-5">
                  <div className="text-center space-y-4">
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${riskLevelConfig[calculateRiskLevel()].color} text-white font-medium`} data-testid="result-risk-level">
                      {calculateRiskLevel() === "very_high" ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                      {riskLevelConfig[calculateRiskLevel()].label}
                    </div>
                    <p className="text-muted-foreground">{riskLevelConfig[calculateRiskLevel()].recommendation}</p>
                  </div>

                  <Separator />

                  {recommendedTemplate && (
                    <div className="space-y-4">
                      <h4 className="font-semibold">Recommended Template</h4>
                      <Card className="border-primary">
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <CardTitle className="text-lg">{recommendedTemplate.name}</CardTitle>
                              <CardDescription>{recommendedTemplate.framework}</CardDescription>
                            </div>
                            <Badge variant="outline" className={complexityColors[recommendedTemplate.complexity]}>
                              {recommendedTemplate.complexity}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground mb-4">{recommendedTemplate.description}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Layers className="h-4 w-4" />
                              {recommendedTemplate.sections} sections
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {recommendedTemplate.estimatedTime}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter className="flex justify-between gap-2">
              {wizardStep > 1 && wizardStep < 5 && (
                <Button variant="outline" onClick={() => setWizardStep(prev => prev - 1)}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              )}
              {wizardStep === 1 && <div />}
              {wizardStep < 5 ? (
                <Button onClick={() => setWizardStep(prev => prev + 1)} disabled={!canProceed()}>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={() => { setWizardOpen(false); if (recommendedTemplate) handleUseTemplate(recommendedTemplate.id); }} data-testid="button-start-assessment">
                  Start Assessment
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {categoriesData && (
        <div className="grid gap-4 md:grid-cols-5">
          {Object.entries(categoriesData).map(([category, stats]) => {
            const IconComponent = categoryIcons[category] || FileSearch;
            return (
              <Card 
                key={category} 
                className={`cursor-pointer transition-colors ${categoryFilter === category ? "border-primary bg-primary/5" : "hover-elevate"}`}
                onClick={() => setCategoryFilter(categoryFilter === category ? "all" : category)}
                data-testid={`card-category-${category.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-primary/10">
                      <IconComponent className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{category.replace(" Assessments", "")}</p>
                      <p className="text-xs text-muted-foreground">{stats.count} templates</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-templates"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground">Category:</Label>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[200px]" data-testid="select-category-filter">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground">Complexity:</Label>
          <Select value={complexityFilter} onValueChange={setComplexityFilter}>
            <SelectTrigger className="w-[140px]" data-testid="select-complexity-filter">
              <SelectValue placeholder="All Levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Badge variant="secondary" className="ml-auto">
          {filteredTemplates.length} template{filteredTemplates.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map(template => (
            <Card key={template.id} className="flex flex-col" data-testid={`card-template-${template.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{template.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <FileSearch className="h-3 w-3" />
                      {template.framework}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={complexityColors[template.complexity]}>
                    {template.complexity}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{template.description}</p>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Layers className="h-4 w-4" />
                    {template.sections} sections
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {template.estimatedTime}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {template.category.replace(" Assessments", "")}
                  </Badge>
                  {template.jurisdiction && (
                    <Badge variant="outline" className="text-xs">
                      <Globe className="h-3 w-3 mr-1" />
                      {template.jurisdiction}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  Used {template.useCount.toLocaleString()} times
                </div>
              </CardContent>
              <div className="p-4 pt-0 flex gap-2">
                <Sheet open={sheetOpen && selectedTemplate?.id === template.id} onOpenChange={(open) => { setSheetOpen(open); if (!open) setSelectedTemplate(null); }}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => { setSelectedTemplate(template); setSheetOpen(true); }} data-testid={`button-view-template-${template.id}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      Preview
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="w-[400px] sm:w-[540px]">
                    <SheetHeader>
                      <SheetTitle>{template.name}</SheetTitle>
                      <SheetDescription>{template.framework}</SheetDescription>
                    </SheetHeader>
                    <ScrollArea className="h-[calc(100vh-12rem)] mt-6">
                      <div className="space-y-6 pr-4">
                        <div>
                          <h4 className="font-semibold mb-2">Description</h4>
                          <p className="text-sm text-muted-foreground">{template.description}</p>
                        </div>

                        <Separator />

                        <div>
                          <h4 className="font-semibold mb-3">Template Sections ({template.sections})</h4>
                          <div className="space-y-2">
                            {template.sectionsList.map((section, i) => (
                              <div key={i} className="flex items-center gap-2 text-sm">
                                <div className="h-6 w-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-medium">
                                  {i + 1}
                                </div>
                                {section}
                              </div>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        <div>
                          <h4 className="font-semibold mb-3">Regulatory Alignment</h4>
                          <div className="flex flex-wrap gap-2">
                            {template.regulatoryAlignment.map((reg, i) => (
                              <Badge key={i} variant="secondary">{reg}</Badge>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        <div className="flex items-center gap-4 text-sm flex-wrap">
                          <div>
                            <span className="text-muted-foreground">Estimated Time:</span>
                            <span className="ml-2 font-medium">{template.estimatedTime}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Complexity:</span>
                            <Badge variant="outline" className={`ml-2 ${complexityColors[template.complexity]}`}>
                              {template.complexity}
                            </Badge>
                          </div>
                        </div>

                        <Button className="w-full" onClick={() => { setSheetOpen(false); handleUseTemplate(template.id); }} data-testid={`button-use-template-sheet-${template.id}`}>
                          Use This Template
                          <ChevronRight className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    </ScrollArea>
                  </SheetContent>
                </Sheet>
                <Button size="sm" className="flex-1" onClick={() => handleUseTemplate(template.id)} data-testid={`button-use-template-${template.id}`}>
                  Use Template
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredTemplates.length === 0 && (
        <Card className="p-12">
          <div className="text-center space-y-2">
            <FileSearch className="h-12 w-12 mx-auto text-muted-foreground" />
            <h3 className="font-semibold">No templates found</h3>
            <p className="text-sm text-muted-foreground">Try adjusting your filters or search query</p>
          </div>
        </Card>
      )}
    </div>
  );
}
