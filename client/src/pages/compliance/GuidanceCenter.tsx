import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  OnboardingChecklist,
  QuickStartTemplates,
  ComplianceHealthScore,
  Glossary,
  KnowledgeBase,
  SmartRecommendations,
  ContextualHelpPanel
} from "@/components/guidance";
import { 
  CheckSquare, 
  Layout, 
  Activity, 
  BookOpen, 
  FileText, 
  Lightbulb,
  HelpCircle,
  GraduationCap
} from "lucide-react";

export default function GuidanceCenter() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="page-guidance-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Guidance Center</h1>
        <p className="text-muted-foreground">
          Your hub for onboarding, learning, and compliance improvement recommendations
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="flex flex-wrap gap-1">
          <TabsTrigger value="overview" className="flex items-center gap-1.5" data-testid="tab-overview">
            <Activity className="w-4 h-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="onboarding" className="flex items-center gap-1.5" data-testid="tab-onboarding">
            <CheckSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Onboarding</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-1.5" data-testid="tab-templates">
            <Layout className="w-4 h-4" />
            <span className="hidden sm:inline">Templates</span>
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="flex items-center gap-1.5" data-testid="tab-recommendations">
            <Lightbulb className="w-4 h-4" />
            <span className="hidden sm:inline">Recommendations</span>
          </TabsTrigger>
          <TabsTrigger value="knowledge" className="flex items-center gap-1.5" data-testid="tab-knowledge">
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Knowledge Base</span>
          </TabsTrigger>
          <TabsTrigger value="glossary" className="flex items-center gap-1.5" data-testid="tab-glossary">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Glossary</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ComplianceHealthScore />
            <SmartRecommendations />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <OnboardingChecklist />
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  Getting Started
                </CardTitle>
                <CardDescription>
                  Welcome to Halogate. Here are some quick tips to help you get started.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-md bg-muted/50">
                  <h4 className="font-medium mb-2">1. Complete Your Profile</h4>
                  <p className="text-sm text-muted-foreground">
                    Set up your organization profile to unlock personalized compliance recommendations.
                  </p>
                </div>
                <div className="p-4 rounded-md bg-muted/50">
                  <h4 className="font-medium mb-2">2. Choose Your Industry</h4>
                  <p className="text-sm text-muted-foreground">
                    Select your industry to get tailored templates and regulatory guidance.
                  </p>
                </div>
                <div className="p-4 rounded-md bg-muted/50">
                  <h4 className="font-medium mb-2">3. Use Quick Start Templates</h4>
                  <p className="text-sm text-muted-foreground">
                    Jump-start your compliance program with pre-built templates for policies and procedures.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="onboarding" className="space-y-6">
          <OnboardingChecklist />
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <QuickStartTemplates />
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <SmartRecommendations />
        </TabsContent>

        <TabsContent value="knowledge" className="space-y-6">
          <KnowledgeBase />
        </TabsContent>

        <TabsContent value="glossary" className="space-y-6">
          <Glossary />
        </TabsContent>
      </Tabs>

      <div className="pt-4 border-t">
        <ContextualHelpPanel pageKey="guidance-center" />
      </div>
    </div>
  );
}
