import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Building2,
  FileText,
  Shield,
  BookOpen,
  CheckCircle2,
  Play,
  RefreshCw,
  Zap,
  Search,
  Download,
  Wand2,
  Globe,
  Users,
  Scale,
  Clock,
  ArrowRight,
  FileCheck,
  Settings,
  AlertTriangle,
  TrendingUp,
  ArrowLeft,
  Calendar
} from "lucide-react";

interface CompanyProfile {
  name: string;
  industry: string;
  size: string;
  employees: number;
  dataSubjects: number;
  regions: string[];
  regulations: string[];
  riskLevel: "low" | "medium" | "high";
}

interface GenerationItem {
  id: string;
  name: string;
  category: string;
  status: "pending" | "generating" | "complete";
  progress?: number;
}

interface ProgramSummary {
  policies: number;
  controls: number;
  playbooks: number;
  regulations: number;
  estimatedTime: string;
  complianceScore: number;
}

const companyProfile: CompanyProfile = {
  name: "TechStart Financial",
  industry: "Financial Technology",
  size: "Mid-Market",
  employees: 450,
  dataSubjects: 2_500_000,
  regions: ["United States", "European Union", "United Kingdom", "Singapore"],
  regulations: ["GDPR", "CCPA", "SOC 2", "PCI DSS", "GLBA", "MAS TRM"],
  riskLevel: "high"
};

const policyItems: GenerationItem[] = [
  { id: "p-1", name: "Data Protection Policy", category: "Core", status: "pending" },
  { id: "p-2", name: "Privacy Notice - External", category: "Core", status: "pending" },
  { id: "p-3", name: "Privacy Notice - Internal", category: "Core", status: "pending" },
  { id: "p-4", name: "Data Retention Policy", category: "Data Lifecycle", status: "pending" },
  { id: "p-5", name: "Data Classification Policy", category: "Data Lifecycle", status: "pending" },
  { id: "p-6", name: "Cookie Policy", category: "Digital", status: "pending" },
  { id: "p-7", name: "Consent Management Policy", category: "Digital", status: "pending" },
  { id: "p-8", name: "DSAR Response Policy", category: "Rights", status: "pending" },
  { id: "p-9", name: "Third-Party Risk Policy", category: "Vendor", status: "pending" },
  { id: "p-10", name: "Data Processing Agreement Template", category: "Vendor", status: "pending" },
  { id: "p-11", name: "Incident Response Policy", category: "Security", status: "pending" },
  { id: "p-12", name: "Breach Notification Policy", category: "Security", status: "pending" },
  { id: "p-13", name: "Access Control Policy", category: "Security", status: "pending" },
  { id: "p-14", name: "Cross-Border Transfer Policy", category: "International", status: "pending" },
  { id: "p-15", name: "Employee Privacy Policy", category: "HR", status: "pending" },
  { id: "p-16", name: "AI Governance Policy", category: "Technology", status: "pending" },
  { id: "p-17", name: "Biometric Data Policy", category: "Technology", status: "pending" },
];

const controlCategories = [
  { name: "Data Governance", count: 12 },
  { name: "Access Controls", count: 15 },
  { name: "Encryption & Security", count: 11 },
  { name: "Consent Management", count: 8 },
  { name: "Rights Management", count: 10 },
  { name: "Vendor Management", count: 9 },
  { name: "Incident Response", count: 7 },
  { name: "Audit & Monitoring", count: 14 },
];

const playbookItems: GenerationItem[] = [
  { id: "pb-1", name: "DSAR Fulfillment Playbook", category: "Operations", status: "pending" },
  { id: "pb-2", name: "Data Breach Response Playbook", category: "Incident", status: "pending" },
  { id: "pb-3", name: "Vendor Onboarding Playbook", category: "Vendor", status: "pending" },
  { id: "pb-4", name: "Privacy Impact Assessment Playbook", category: "Assessment", status: "pending" },
  { id: "pb-5", name: "Data Mapping Playbook", category: "Operations", status: "pending" },
  { id: "pb-6", name: "Consent Collection Playbook", category: "Digital", status: "pending" },
  { id: "pb-7", name: "Cross-Border Transfer Playbook", category: "International", status: "pending" },
  { id: "pb-8", name: "Employee Training Playbook", category: "Training", status: "pending" },
  { id: "pb-9", name: "Audit Preparation Playbook", category: "Audit", status: "pending" },
  { id: "pb-10", name: "Privacy by Design Playbook", category: "Development", status: "pending" },
  { id: "pb-11", name: "Cookie Consent Playbook", category: "Digital", status: "pending" },
  { id: "pb-12", name: "Data Retention Execution Playbook", category: "Data Lifecycle", status: "pending" },
];

export default function AutomatedProgramDemo() {
  const [activePhase, setActivePhase] = useState<"analysis" | "generation" | "review">("analysis");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [policies, setPolicies] = useState<GenerationItem[]>(policyItems);
  const [controlsProgress, setControlsProgress] = useState(0);
  const [playbooks, setPlaybooks] = useState<GenerationItem[]>(playbookItems);
  
  const [generationPhase, setGenerationPhase] = useState<"policies" | "controls" | "playbooks" | "complete">("policies");
  const [programSummary, setProgramSummary] = useState<ProgramSummary | null>(null);
  
  const [logs, setLogs] = useState<string[]>([]);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setLogs([]);
    addLog("Starting company profile analysis...");

    const steps = [
      { progress: 15, log: `Analyzing company: ${companyProfile.name}` },
      { progress: 25, log: `Industry detected: ${companyProfile.industry}` },
      { progress: 35, log: `Company size: ${companyProfile.size} (${companyProfile.employees} employees)` },
      { progress: 45, log: `Data subjects identified: ${companyProfile.dataSubjects.toLocaleString()}` },
      { progress: 55, log: `Operating regions: ${companyProfile.regions.join(", ")}` },
      { progress: 70, log: "Mapping applicable regulations..." },
      { progress: 80, log: `Regulations identified: ${companyProfile.regulations.join(", ")}` },
      { progress: 90, log: `Risk level assessment: ${companyProfile.riskLevel.toUpperCase()}` },
      { progress: 100, log: "Analysis complete. Ready for program generation." },
    ];

    for (const step of steps) {
      await new Promise(r => setTimeout(r, 400));
      setAnalysisProgress(step.progress);
      addLog(step.log);
    }

    setIsAnalyzing(false);
    setAnalysisComplete(true);
    toast({
      title: "Analysis Complete",
      description: "Company profile analyzed. Ready to generate privacy program.",
    });
  };

  const generateProgram = async () => {
    setIsGenerating(true);
    setActivePhase("generation");
    addLog("Starting automated program generation...");
    addLog("AI engine initialized. Processing requirements...");

    // Generate policies
    setGenerationPhase("policies");
    addLog("Phase 1: Generating privacy policies...");
    
    for (let i = 0; i < policies.length; i++) {
      setPolicies(prev => prev.map((p, idx) => 
        idx === i ? { ...p, status: "generating", progress: 0 } : p
      ));
      
      addLog(`  Creating: ${policies[i].name}`);
      
      for (let progress = 0; progress <= 100; progress += 25) {
        await new Promise(r => setTimeout(r, 80));
        setPolicies(prev => prev.map((p, idx) => 
          idx === i ? { ...p, progress } : p
        ));
      }
      
      setPolicies(prev => prev.map((p, idx) => 
        idx === i ? { ...p, status: "complete", progress: 100 } : p
      ));
    }
    
    addLog(`Policies complete: ${policies.length} policies generated`);

    // Generate controls
    setGenerationPhase("controls");
    addLog("Phase 2: Mapping privacy controls...");
    
    let totalControls = 0;
    for (const category of controlCategories) {
      addLog(`  Mapping controls: ${category.name} (${category.count} controls)`);
      for (let i = 0; i < category.count; i++) {
        totalControls++;
        const progress = Math.round((totalControls / 86) * 100);
        setControlsProgress(progress);
        await new Promise(r => setTimeout(r, 40));
      }
    }
    
    addLog(`Controls complete: 86+ controls mapped to regulations`);

    // Generate playbooks
    setGenerationPhase("playbooks");
    addLog("Phase 3: Generating operational playbooks...");
    
    for (let i = 0; i < playbooks.length; i++) {
      setPlaybooks(prev => prev.map((p, idx) => 
        idx === i ? { ...p, status: "generating", progress: 0 } : p
      ));
      
      addLog(`  Creating: ${playbooks[i].name}`);
      
      for (let progress = 0; progress <= 100; progress += 33) {
        await new Promise(r => setTimeout(r, 100));
        setPlaybooks(prev => prev.map((p, idx) => 
          idx === i ? { ...p, progress: Math.min(progress, 100) } : p
        ));
      }
      
      setPlaybooks(prev => prev.map((p, idx) => 
        idx === i ? { ...p, status: "complete", progress: 100 } : p
      ));
    }
    
    addLog(`Playbooks complete: ${playbooks.length} playbooks generated`);

    // Finalize
    setGenerationPhase("complete");
    addLog("Finalizing privacy program...");
    addLog("Cross-referencing with regulatory requirements...");
    addLog("Generating compliance score...");
    
    await new Promise(r => setTimeout(r, 500));
    
    setProgramSummary({
      policies: 17,
      controls: 86,
      playbooks: 12,
      regulations: companyProfile.regulations.length,
      estimatedTime: "4-6 weeks",
      complianceScore: 94
    });
    
    addLog("Program generation complete!");
    setIsGenerating(false);
    setActivePhase("review");
    
    toast({
      title: "Program Generated",
      description: "Your complete privacy program is ready for review.",
    });
  };

  const handleDownloadAll = () => {
    addLog("Preparing download package...");
    addLog("Compiling policies, controls matrix, and playbooks...");
    toast({
      title: "Download Started",
      description: "Your privacy program package is being prepared.",
    });
    addLog("Download complete: TechStart_Privacy_Program.zip");
  };

  const handleReset = () => {
    setActivePhase("analysis");
    setIsAnalyzing(false);
    setAnalysisComplete(false);
    setAnalysisProgress(0);
    setIsGenerating(false);
    setPolicies(policyItems);
    setControlsProgress(0);
    setPlaybooks(playbookItems);
    setGenerationPhase("policies");
    setProgramSummary(null);
    setLogs([]);
  };

  const completedPolicies = policies.filter(p => p.status === "complete").length;
  const completedPlaybooks = playbooks.filter(p => p.status === "complete").length;

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "high":
        return <Badge variant="destructive">High Risk</Badge>;
      case "medium":
        return <Badge variant="secondary">Medium Risk</Badge>;
      default:
        return <Badge variant="default">Low Risk</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SampleDataBanner message="This demo uses sample data for illustration. No real data is created or stored." className="mx-6 mt-4" data-testid="banner-sample-demo" />
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" data-testid="button-back-to-demos" asChild>
                <Link href="/demos">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold" data-testid="text-demo-title">Automated Program Generation</h1>
                <p className="text-muted-foreground">AI-powered privacy program builder demonstration</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sm">
                <Play className="h-3 w-3 mr-1" />
                Demo Mode
              </Badge>
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button size="sm" data-testid="button-schedule-demo" asChild>
                <Link href="/request-demo">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Demo
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card className={activePhase === "analysis" ? "ring-2 ring-primary" : ""}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-md bg-primary/10">
                    <Search className="h-4 w-4 text-primary" />
                  </div>
                  Phase 1: Analysis
                </CardTitle>
                {analysisComplete && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Analyze company profile and requirements
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{analysisComplete ? "Complete" : `${analysisProgress}%`}</span>
                <Button
                  size="sm"
                  onClick={() => setActivePhase("analysis")}
                  variant={activePhase === "analysis" ? "default" : "outline"}
                  data-testid="button-phase-analysis"
                >
                  View
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className={activePhase === "generation" ? "ring-2 ring-primary" : ""}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-md bg-primary/10">
                    <Zap className="h-4 w-4 text-primary" />
                  </div>
                  Phase 2: Generation
                </CardTitle>
                {generationPhase === "complete" && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                AI generates policies, controls & playbooks
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">
                  {completedPolicies}/17 policies
                </span>
                <Button
                  size="sm"
                  onClick={() => setActivePhase("generation")}
                  variant={activePhase === "generation" ? "default" : "outline"}
                  disabled={!analysisComplete}
                  data-testid="button-phase-generation"
                >
                  View
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className={activePhase === "review" ? "ring-2 ring-primary" : ""}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-2 rounded-md bg-primary/10">
                    <FileCheck className="h-4 w-4 text-primary" />
                  </div>
                  Phase 3: Review
                </CardTitle>
                {programSummary && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Review and download complete program
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">
                  {programSummary ? `${programSummary.complianceScore}% ready` : "Pending"}
                </span>
                <Button
                  size="sm"
                  onClick={() => setActivePhase("review")}
                  variant={activePhase === "review" ? "default" : "outline"}
                  disabled={!programSummary}
                  data-testid="button-phase-review"
                >
                  View
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {activePhase === "analysis" && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <CardTitle>Company Profile Analysis</CardTitle>
                      <CardDescription>Analyze organization to determine privacy requirements</CardDescription>
                    </div>
                    <Button
                      onClick={runAnalysis}
                      disabled={isAnalyzing || analysisComplete}
                      data-testid="button-run-analysis"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : analysisComplete ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Analysis Complete
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Start Analysis
                        </>
                      )}
                    </Button>
                  </div>
                  {isAnalyzing && (
                    <Progress value={analysisProgress} className="mt-4" />
                  )}
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 border rounded-md" data-testid="card-company-profile">
                      <div className="p-3 rounded-md bg-primary/10">
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                          <h3 className="text-lg font-semibold">{companyProfile.name}</h3>
                          {getRiskBadge(companyProfile.riskLevel)}
                        </div>
                        <p className="text-muted-foreground">{companyProfile.industry}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 border rounded-md text-center" data-testid="metric-employees">
                        <Users className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                        <div className="text-2xl font-bold">{companyProfile.employees}</div>
                        <div className="text-xs text-muted-foreground">Employees</div>
                      </div>
                      <div className="p-4 border rounded-md text-center" data-testid="metric-data-subjects">
                        <Globe className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                        <div className="text-2xl font-bold">{(companyProfile.dataSubjects / 1000000).toFixed(1)}M</div>
                        <div className="text-xs text-muted-foreground">Data Subjects</div>
                      </div>
                      <div className="p-4 border rounded-md text-center" data-testid="metric-regions">
                        <Globe className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                        <div className="text-2xl font-bold">{companyProfile.regions.length}</div>
                        <div className="text-xs text-muted-foreground">Regions</div>
                      </div>
                      <div className="p-4 border rounded-md text-center" data-testid="metric-regulations">
                        <Scale className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                        <div className="text-2xl font-bold">{companyProfile.regulations.length}</div>
                        <div className="text-xs text-muted-foreground">Regulations</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Operating Regions</h4>
                      <div className="flex flex-wrap gap-2">
                        {companyProfile.regions.map(region => (
                          <Badge key={region} variant="outline">{region}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Applicable Regulations</h4>
                      <div className="flex flex-wrap gap-2">
                        {companyProfile.regulations.map(reg => (
                          <Badge key={reg} variant="secondary">{reg}</Badge>
                        ))}
                      </div>
                    </div>

                    {analysisComplete && (
                      <div className="flex items-center justify-between gap-4 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          <span className="font-medium">Analysis complete. Ready to generate program.</span>
                        </div>
                        <Button onClick={generateProgram} disabled={isGenerating} data-testid="button-generate-program">
                          Generate Program
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {activePhase === "generation" && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <CardTitle>Program Generation</CardTitle>
                      <CardDescription>AI is generating your complete privacy program</CardDescription>
                    </div>
                    {!isGenerating && !programSummary && (
                      <Button onClick={generateProgram} data-testid="button-start-generation">
                        <Wand2 className="h-4 w-4 mr-2" />
                        Start Generation
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-primary" />
                          <span className="font-medium">Privacy Policies</span>
                        </div>
                        <Badge variant={completedPolicies === 17 ? "default" : "outline"}>
                          {completedPolicies}/17
                        </Badge>
                      </div>
                      <Progress value={(completedPolicies / 17) * 100} className="h-2" />
                      
                      {generationPhase === "policies" && (
                        <ScrollArea className="h-48 border rounded-md p-3">
                          <div className="space-y-2">
                            {policies.map(policy => (
                              <div 
                                key={policy.id} 
                                className="flex items-center justify-between gap-2 py-1"
                                data-testid={`policy-${policy.id}`}
                              >
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  {policy.status === "complete" && (
                                    <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                                  )}
                                  {policy.status === "generating" && (
                                    <RefreshCw className="h-4 w-4 text-primary animate-spin flex-shrink-0" />
                                  )}
                                  {policy.status === "pending" && (
                                    <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                  )}
                                  <span className="text-sm truncate">{policy.name}</span>
                                </div>
                                <Badge variant="outline" className="text-xs flex-shrink-0">{policy.category}</Badge>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Shield className="h-5 w-5 text-primary" />
                          <span className="font-medium">Privacy Controls</span>
                        </div>
                        <Badge variant={controlsProgress === 100 ? "default" : "outline"}>
                          {Math.round(controlsProgress * 0.86)}/86
                        </Badge>
                      </div>
                      <Progress value={controlsProgress} className="h-2" />
                      
                      {generationPhase === "controls" && (
                        <div className="grid grid-cols-2 gap-2">
                          {controlCategories.map((cat, idx) => (
                            <div key={cat.name} className="flex items-center justify-between gap-2 p-2 border rounded-md text-sm">
                              <span className="truncate">{cat.name}</span>
                              <Badge variant="outline" className="text-xs">{cat.count}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-primary" />
                          <span className="font-medium">Operational Playbooks</span>
                        </div>
                        <Badge variant={completedPlaybooks === 12 ? "default" : "outline"}>
                          {completedPlaybooks}/12
                        </Badge>
                      </div>
                      <Progress value={(completedPlaybooks / 12) * 100} className="h-2" />
                      
                      {generationPhase === "playbooks" && (
                        <ScrollArea className="h-48 border rounded-md p-3">
                          <div className="space-y-2">
                            {playbooks.map(playbook => (
                              <div 
                                key={playbook.id} 
                                className="flex items-center justify-between gap-2 py-1"
                                data-testid={`playbook-${playbook.id}`}
                              >
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  {playbook.status === "complete" && (
                                    <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                                  )}
                                  {playbook.status === "generating" && (
                                    <RefreshCw className="h-4 w-4 text-primary animate-spin flex-shrink-0" />
                                  )}
                                  {playbook.status === "pending" && (
                                    <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                  )}
                                  <span className="text-sm truncate">{playbook.name}</span>
                                </div>
                                <Badge variant="outline" className="text-xs flex-shrink-0">{playbook.category}</Badge>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activePhase === "review" && programSummary && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <CardTitle>Program Summary</CardTitle>
                      <CardDescription>Your complete privacy program is ready</CardDescription>
                    </div>
                    <Button onClick={handleDownloadAll} data-testid="button-download-all">
                      <Download className="h-4 w-4 mr-2" />
                      Download All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 border rounded-md text-center" data-testid="summary-policies">
                        <FileText className="h-6 w-6 mx-auto mb-2 text-primary" />
                        <div className="text-3xl font-bold">{programSummary.policies}</div>
                        <div className="text-sm text-muted-foreground">Policies</div>
                      </div>
                      <div className="p-4 border rounded-md text-center" data-testid="summary-controls">
                        <Shield className="h-6 w-6 mx-auto mb-2 text-primary" />
                        <div className="text-3xl font-bold">{programSummary.controls}</div>
                        <div className="text-sm text-muted-foreground">Controls</div>
                      </div>
                      <div className="p-4 border rounded-md text-center" data-testid="summary-playbooks">
                        <BookOpen className="h-6 w-6 mx-auto mb-2 text-primary" />
                        <div className="text-3xl font-bold">{programSummary.playbooks}</div>
                        <div className="text-sm text-muted-foreground">Playbooks</div>
                      </div>
                      <div className="p-4 border rounded-md text-center" data-testid="summary-regulations">
                        <Scale className="h-6 w-6 mx-auto mb-2 text-primary" />
                        <div className="text-3xl font-bold">{programSummary.regulations}</div>
                        <div className="text-sm text-muted-foreground">Regulations</div>
                      </div>
                    </div>

                    <div className="p-4 border rounded-md">
                      <div className="flex items-center justify-between gap-4 mb-4">
                        <span className="font-medium">Compliance Readiness Score</span>
                        <span className="text-2xl font-bold text-green-600">{programSummary.complianceScore}%</span>
                      </div>
                      <Progress value={programSummary.complianceScore} className="h-3" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded-md">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Estimated Implementation</span>
                        </div>
                        <p className="text-2xl font-semibold">{programSummary.estimatedTime}</p>
                      </div>
                      <div className="p-4 border rounded-md">
                        <div className="flex items-center gap-2 mb-2">
                          <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">Program Status</span>
                        </div>
                        <Badge variant="default" className="text-base">Ready for Review</Badge>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Downloadable Assets</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <Button variant="outline" className="justify-start" data-testid="button-download-policies">
                          <FileText className="h-4 w-4 mr-2" />
                          Policy Bundle (17)
                        </Button>
                        <Button variant="outline" className="justify-start" data-testid="button-download-controls">
                          <Shield className="h-4 w-4 mr-2" />
                          Controls Matrix (86)
                        </Button>
                        <Button variant="outline" className="justify-start" data-testid="button-download-playbooks">
                          <BookOpen className="h-4 w-4 mr-2" />
                          Playbook Set (12)
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Generation Console
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] border rounded-md bg-muted/30 p-3">
                  <div className="space-y-1 font-mono text-xs" data-testid="console-logs">
                    {logs.length === 0 ? (
                      <p className="text-muted-foreground">Waiting for analysis to start...</p>
                    ) : (
                      logs.map((log, idx) => (
                        <div key={idx} className="text-muted-foreground">{log}</div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Generation Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm">Policies</span>
                    <Badge variant={completedPolicies === 17 ? "default" : "outline"}>
                      {completedPolicies === 17 ? "Complete" : `${completedPolicies}/17`}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm">Controls</span>
                    <Badge variant={controlsProgress === 100 ? "default" : "outline"}>
                      {controlsProgress === 100 ? "Complete" : `${controlsProgress}%`}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm">Playbooks</span>
                    <Badge variant={completedPlaybooks === 12 ? "default" : "outline"}>
                      {completedPlaybooks === 12 ? "Complete" : `${completedPlaybooks}/12`}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
