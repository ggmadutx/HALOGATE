import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SecurityAssessmentSummaryCard } from "@/components/security/SecurityAssessmentStep";
import { 
  FileText, 
  Database, 
  Shield, 
  GraduationCap, 
  PlayCircle, 
  ClipboardList,
  Check,
  ChevronRight,
  Wand2,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  Code,
  Copy,
  Server,
  Network
} from "lucide-react";

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, '_')
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

interface InfrastructureCode {
  type: "terraform" | "kubernetes" | "policy";
  name: string;
  description: string;
  code: string;
}

interface ResolutionStrategy {
  name: string;
  description: string;
  technicalApproach: string;
  controls: string[];
  implementationSteps: string[];
  infrastructureCode?: InfrastructureCode[];
}

interface CollisionResult {
  status: string;
  conflictPair?: [string, string];
  riskLevel?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  recommendedFix?: string;
  details?: string;
  affectedRegulations: string[];
  resolutionStrategy?: ResolutionStrategy;
}

interface CollisionAnalysis {
  collisions: CollisionResult[];
  recommendedControls: string[];
  hasCollisions: boolean;
  criticalCount: number;
  highCount: number;
}

interface BlueprintData {
  profile: {
    id: string;
    name: string;
    companyType: string;
    programGenerated: boolean;
    programGeneratedAt: string | null;
    regulations: string[];
  };
  manifest: {
    generatedAt: string;
    inputSummary: {
      companyType: string;
      regulations: string[];
      dataCategories: string[];
      priorityAreas: string[];
      riskAppetite: string;
    };
    artifacts: Array<{
      type: string;
      id: string;
      title: string;
      reason: string;
    }>;
  };
  artifacts: {
    policies: number;
    dataInventory: number;
    pias: number;
    privacyControls: number;
    trainingModules: number;
    playbooks: number;
    tasks: number;
  };
  details: {
    policies: Array<{ id: string; title: string; category: string; status: string }>;
    dataInventory: Array<{ id: string; dataType: string; classification: string }>;
    pias: Array<{ id: string; projectName: string; privacyPosture: string }>;
    playbooks: Array<{ id: string; title: string; category: string; status: string }>;
  };
  collisionAnalysis?: CollisionAnalysis | null;
}

const ARTIFACT_ICONS: Record<string, typeof FileText> = {
  policies: FileText,
  dataInventory: Database,
  pias: Shield,
  privacyControls: Shield,
  trainingModules: GraduationCap,
  playbooks: PlayCircle,
  tasks: ClipboardList,
};

const ARTIFACT_LABELS: Record<string, string> = {
  policies: "Privacy Policies",
  dataInventory: "Data Inventory",
  pias: "Privacy Impact Assessments",
  privacyControls: "Privacy Controls",
  trainingModules: "Training Modules",
  playbooks: "Implementation Playbooks",
  tasks: "Lifecycle Tasks",
};

export default function ProgramBlueprint() {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Clear onboarding session state when landing on blueprint page
  // This ensures the session is only cleared after successful navigation
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('halogate_onboarding_step');
      sessionStorage.removeItem('halogate_onboarding_profile_id');
      sessionStorage.removeItem('halogate_onboarding_in_progress');
    }
  }, []);

  const { data: blueprint, isLoading, error } = useQuery<BlueprintData>({
    queryKey: ["/api/lifecycle/org-profiles", id, "program-blueprint"],
    enabled: !!id,
  });

  const regenerateMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/lifecycle/org-profiles/${id}/generate-program`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/org-profiles", id, "program-blueprint"] });
      toast({
        title: "Program Regenerated",
        description: "Your privacy program has been updated with new artifacts.",
      });
    },
    onError: () => {
      toast({
        title: "Already Generated",
        description: "This program has already been generated. No changes made.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error || !blueprint) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">Unable to load program blueprint.</p>
              <Button onClick={() => navigate("/lifecycle/onboarding")}>
                Start Onboarding
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { profile, manifest, artifacts, details, collisionAnalysis } = blueprint;
  const totalArtifacts = Object.values(artifacts).reduce((sum, count) => sum + count, 0);
  
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Copied to Clipboard",
      description: "Infrastructure code has been copied.",
    });
  };

  const getCodeTypeIcon = (type: string) => {
    switch (type) {
      case "terraform":
        return Server;
      case "kubernetes":
        return Network;
      default:
        return Code;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Wand2 className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold" data-testid="text-blueprint-title">
              Privacy Program Blueprint
            </h1>
          </div>
          <p className="text-muted-foreground">
            Auto-generated privacy infrastructure for {profile.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => regenerateMutation.mutate()}
            disabled={regenerateMutation.isPending}
            data-testid="button-regenerate"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${regenerateMutation.isPending ? "animate-spin" : ""}`} />
            Regenerate
          </Button>
          <Button onClick={() => navigate("/lifecycle")} data-testid="button-continue">
            Continue to Dashboard
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-5 h-5 text-green-500" />
                <span className="font-semibold text-green-700 dark:text-green-400">
                  Program Successfully Generated
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Based on your organization profile, we've created {totalArtifacts} privacy artifacts
                tailored to {manifest?.inputSummary?.regulations?.join(", ") || "your regulations"}.
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary" data-testid="text-artifact-count">
                {totalArtifacts}
              </div>
              <div className="text-sm text-muted-foreground">Total Artifacts</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {Object.entries(artifacts).map(([key, count]) => {
          const Icon = ARTIFACT_ICONS[key] || FileText;
          return (
            <Card key={key} className="hover-elevate cursor-pointer" data-testid={`card-artifact-${key}`}>
              <CardContent className="pt-4 text-center">
                <Icon className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-xs text-muted-foreground">{ARTIFACT_LABELS[key]}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {id && <SecurityAssessmentSummaryCard orgProfileId={id} />}

      <Tabs defaultValue={collisionAnalysis?.hasCollisions ? "infrastructure" : "policies"} className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-4">
          <TabsTrigger value="policies" data-testid="tab-policies">
            Policies ({details.policies?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="inventory" data-testid="tab-inventory">
            Data Inventory ({details.dataInventory?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="pias" data-testid="tab-pias">
            PIAs ({details.pias?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="playbooks" data-testid="tab-playbooks">
            Playbooks ({details.playbooks?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="infrastructure" data-testid="tab-infrastructure" className="flex items-center gap-1">
            {collisionAnalysis?.hasCollisions && (
              <AlertTriangle className="w-4 h-4 text-orange-500" />
            )}
            Infrastructure
          </TabsTrigger>
        </TabsList>

        <TabsContent value="policies">
          <Card>
            <CardHeader>
              <CardTitle>Generated Policies</CardTitle>
              <CardDescription>
                Privacy policies aligned with your regulatory requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {details.policies?.length ? (
                    details.policies.map((policy) => (
                      <div
                        key={policy.id}
                        className="flex items-center justify-between p-3 rounded-md border hover-elevate"
                        data-testid={`row-policy-${policy.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{policy.title}</div>
                            <div className="text-sm text-muted-foreground">{policy.category}</div>
                          </div>
                        </div>
                        <Badge variant="secondary">{formatStatus(policy.status)}</Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No policies generated yet. Use the seed button in the Policy Library.</p>
                      <Button variant="outline" className="mt-4" onClick={() => navigate("/policies")}>
                        Go to Policy Library
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <CardTitle>Data Inventory</CardTitle>
              <CardDescription>
                Mapped data categories based on your processing activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {details.dataInventory?.length ? (
                    details.dataInventory.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-md border hover-elevate"
                        data-testid={`row-inventory-${item.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <Database className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{item.dataType}</div>
                          </div>
                        </div>
                        <Badge
                          variant={
                            item.classification === "secret"
                              ? "destructive"
                              : item.classification === "confidential"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {item.classification}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No data inventory items yet.</p>
                      <Button variant="outline" className="mt-4" onClick={() => navigate("/inventory")}>
                        Go to Data Inventory
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pias">
          <Card>
            <CardHeader>
              <CardTitle>Privacy Impact Assessments</CardTitle>
              <CardDescription>
                Required assessments for your high-risk processing activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {details.pias?.length ? (
                    details.pias.map((pia) => (
                      <div
                        key={pia.id}
                        className="flex items-center justify-between p-3 rounded-md border hover-elevate"
                        data-testid={`row-pia-${pia.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <Shield className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{pia.projectName}</div>
                          </div>
                        </div>
                        <Badge variant="secondary">{pia.privacyPosture}</Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No PIAs created yet.</p>
                      <Button variant="outline" className="mt-4" onClick={() => navigate("/pia")}>
                        Go to Privacy Impact Assessments
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="playbooks">
          <Card>
            <CardHeader>
              <CardTitle>Implementation Playbooks</CardTitle>
              <CardDescription>
                Step-by-step guides for your privacy transformation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {details.playbooks?.length ? (
                    details.playbooks.map((playbook) => (
                      <div
                        key={playbook.id}
                        className="flex items-center justify-between p-3 rounded-md border hover-elevate"
                        data-testid={`row-playbook-${playbook.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <PlayCircle className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{playbook.title}</div>
                            <div className="text-sm text-muted-foreground">{playbook.category}</div>
                          </div>
                        </div>
                        <Badge variant="secondary">{formatStatus(playbook.status)}</Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No playbooks created yet. Use the seed buttons in the Playbook section.</p>
                      <Button variant="outline" className="mt-4" onClick={() => navigate("/playbook")}>
                        Go to Playbook Library
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="infrastructure">
          <div className="space-y-4">
            {collisionAnalysis?.hasCollisions ? (
              <>
                <Card className="border-orange-500/20 bg-orange-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-orange-500" />
                      Legal Collision Resolution Required
                    </CardTitle>
                    <CardDescription>
                      Your selected regulations ({profile.regulations?.join(", ")}) have {collisionAnalysis.criticalCount} critical and {collisionAnalysis.highCount} high-priority conflicts that require infrastructure changes.
                    </CardDescription>
                  </CardHeader>
                </Card>

                {collisionAnalysis.collisions.map((collision, index) => (
                  <Card key={index} data-testid={`card-collision-${index}`}>
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <CardTitle className="text-lg">
                          {collision.resolutionStrategy?.name || collision.recommendedFix}
                        </CardTitle>
                        <Badge 
                          variant={collision.riskLevel === "CRITICAL" ? "destructive" : "secondary"}
                          className={collision.riskLevel === "CRITICAL" ? "" : "bg-orange-500 text-white"}
                        >
                          {collision.riskLevel} Risk
                        </Badge>
                      </div>
                      <CardDescription>
                        {collision.details}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {collision.resolutionStrategy?.technicalApproach && (
                        <div className="p-3 rounded-md bg-muted/50">
                          <div className="text-sm font-medium mb-1">Technical Approach</div>
                          <p className="text-sm text-muted-foreground">
                            {collision.resolutionStrategy.technicalApproach}
                          </p>
                        </div>
                      )}

                      {collision.resolutionStrategy?.controls && collision.resolutionStrategy.controls.length > 0 && (
                        <div>
                          <div className="text-sm font-medium mb-2">Required Halogate Controls</div>
                          <div className="flex flex-wrap gap-2">
                            {collision.resolutionStrategy.controls.map((control, i) => (
                              <Badge key={i} variant="outline">{control}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {collision.resolutionStrategy?.implementationSteps && collision.resolutionStrategy.implementationSteps.length > 0 && (
                        <div>
                          <div className="text-sm font-medium mb-2">Implementation Steps</div>
                          <ol className="space-y-1 text-sm text-muted-foreground list-decimal list-inside">
                            {collision.resolutionStrategy.implementationSteps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {collision.resolutionStrategy?.infrastructureCode && collision.resolutionStrategy.infrastructureCode.length > 0 && (
                        <div className="space-y-3">
                          <div className="text-sm font-medium">Generated Infrastructure Code</div>
                          {collision.resolutionStrategy.infrastructureCode.map((infra, i) => {
                            const IconComponent = getCodeTypeIcon(infra.type);
                            return (
                              <Card key={i} className="bg-muted/30">
                                <CardHeader className="pb-2">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      <IconComponent className="w-4 h-4 text-muted-foreground" />
                                      <span className="font-medium text-sm">{infra.name}</span>
                                      <Badge variant="outline" className="text-xs">{infra.type}</Badge>
                                    </div>
                                    <Button 
                                      size="sm" 
                                      variant="ghost" 
                                      onClick={() => copyToClipboard(infra.code)}
                                      data-testid={`button-copy-${i}`}
                                    >
                                      <Copy className="w-4 h-4" />
                                    </Button>
                                  </div>
                                  <p className="text-xs text-muted-foreground">{infra.description}</p>
                                </CardHeader>
                                <CardContent>
                                  <ScrollArea className="h-[200px]">
                                    <pre className="text-xs font-mono p-3 bg-background rounded-md border overflow-x-auto">
                                      <code>{infra.code}</code>
                                    </pre>
                                  </ScrollArea>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Check className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <h3 className="text-lg font-semibold mb-2">No Infrastructure Changes Required</h3>
                    <p className="text-muted-foreground">
                      Your selected regulations are compatible and don't require special infrastructure configurations.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>What's Next?</CardTitle>
          <CardDescription>
            Your privacy program is ready. Here are your recommended next steps:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-3 p-4 rounded-md border hover-elevate cursor-pointer" onClick={() => navigate("/policies")}>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">1</span>
              </div>
              <div>
                <div className="font-medium">Review Policies</div>
                <p className="text-sm text-muted-foreground">
                  Customize and approve your privacy policies
                </p>
              </div>
              <ChevronRight className="w-5 h-5 ml-auto text-muted-foreground" />
            </div>
            <div className="flex items-start gap-3 p-4 rounded-md border hover-elevate cursor-pointer" onClick={() => navigate("/pia")}>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">2</span>
              </div>
              <div>
                <div className="font-medium">Complete PIAs</div>
                <p className="text-sm text-muted-foreground">
                  Finish impact assessments for high-risk activities
                </p>
              </div>
              <ChevronRight className="w-5 h-5 ml-auto text-muted-foreground" />
            </div>
            <div className="flex items-start gap-3 p-4 rounded-md border hover-elevate cursor-pointer" onClick={() => navigate("/playbook")}>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">3</span>
              </div>
              <div>
                <div className="font-medium">Start Playbooks</div>
                <p className="text-sm text-muted-foreground">
                  Execute your privacy transformation journey
                </p>
              </div>
              <ChevronRight className="w-5 h-5 ml-auto text-muted-foreground" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
