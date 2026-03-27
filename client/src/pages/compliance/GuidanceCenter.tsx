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
 GraduationCap,
 ExternalLink,
 Shield,
 Globe,
 Lock,
 Search as SearchIcon
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function GuidanceCenter() {
 const [activeTab, setActiveTab] = useState("overview");

 return (
 <div className="container mx-auto p-6 space-y-6" data-testid="page-guidance-center"> <div className="flex flex-col gap-2"> <h1 className="text-3xl font-bold tracking-tight">Guidance Center</h1> <p className="text-muted-foreground">Your hub for onboarding, learning</p> </div> <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6"> <TabsList className="flex flex-wrap gap-1"> <TabsTrigger value="overview" className="flex items-center gap-1.5" data-testid="tab-overview"> <Activity className="w-4 h-4" /> <span className="hidden sm:inline">Overview</span> </TabsTrigger> <TabsTrigger value="onboarding" className="flex items-center gap-1.5" data-testid="tab-onboarding"> <CheckSquare className="w-4 h-4" /> <span className="hidden sm:inline">Onboarding</span> </TabsTrigger> <TabsTrigger value="templates" className="flex items-center gap-1.5" data-testid="tab-templates"> <Layout className="w-4 h-4" /> <span className="hidden sm:inline">Templates</span> </TabsTrigger> <TabsTrigger value="recommendations" className="flex items-center gap-1.5" data-testid="tab-recommendations"> <Lightbulb className="w-4 h-4" /> <span className="hidden sm:inline">Recommendations</span> </TabsTrigger> <TabsTrigger value="knowledge" className="flex items-center gap-1.5" data-testid="tab-knowledge"> <FileText className="w-4 h-4" /> <span className="hidden sm:inline">Knowledge Base</span> </TabsTrigger> <TabsTrigger value="glossary" className="flex items-center gap-1.5" data-testid="tab-glossary"> <BookOpen className="w-4 h-4" /> <span className="hidden sm:inline">Glossary</span> </TabsTrigger> </TabsList> <TabsContent value="overview" className="space-y-6"> <div className="grid gap-6 lg:grid-cols-2"> <ComplianceHealthScore /> <SmartRecommendations /> </div> <div className="grid gap-6 lg:grid-cols-2"> <OnboardingChecklist /> <Card> <CardHeader> <CardTitle className="flex items-center gap-2"> <GraduationCap className="w-5 h-5 text-primary" /> Getting Started
 </CardTitle> <CardDescription>Welcome to Halogate</CardDescription> </CardHeader> <CardContent className="space-y-4"> <div className="p-4 rounded-md bg-muted/50"> <h4 className="font-medium mb-2">1. Complete Your Profile</h4> <p className="text-sm text-muted-foreground">Set up your organization profile to unlock</p> </div> <div className="p-4 rounded-md bg-muted/50"> <h4 className="font-medium mb-2">2. Choose Your Industry</h4> <p className="text-sm text-muted-foreground">Select your industry to get tailored templates</p> </div> <div className="p-4 rounded-md bg-muted/50"> <h4 className="font-medium mb-2">3. Use Quick Start Templates</h4> <p className="text-sm text-muted-foreground">Jump-start your compliance program with pre-built</p> </div> </CardContent> </Card> </div> <Card data-testid="card-recommended-security-tools">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Recommended Security Tools
            </CardTitle>
            <CardDescription>
              Free third-party tools to assess and improve your security posture. These are independent resources not affiliated with Halogate.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <a
                href="https://securityheaders.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
                data-testid="link-security-headers"
              >
                <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                  <div className="flex items-start justify-between mb-2">
                    <Shield className="w-8 h-8 text-blue-500" />
                    <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h4 className="font-semibold text-sm mb-1">Security Headers</h4>
                  <p className="text-xs text-muted-foreground mb-2">Scan your domain for HTTP security headers and get an instant letter grade.</p>
                  <Badge variant="outline" className="text-xs">Free</Badge>
                </div>
              </a>
              <a
                href="https://www.ssllabs.com/ssltest/"
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
                data-testid="link-ssl-labs"
              >
                <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                  <div className="flex items-start justify-between mb-2">
                    <Lock className="w-8 h-8 text-green-500" />
                    <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h4 className="font-semibold text-sm mb-1">SSL Labs</h4>
                  <p className="text-xs text-muted-foreground mb-2">Deep analysis of your SSL/TLS configuration with a detailed security grade.</p>
                  <Badge variant="outline" className="text-xs">Free</Badge>
                </div>
              </a>
              <a
                href="https://observatory.mozilla.org"
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
                data-testid="link-mozilla-observatory"
              >
                <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                  <div className="flex items-start justify-between mb-2">
                    <Globe className="w-8 h-8 text-orange-500" />
                    <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h4 className="font-semibold text-sm mb-1">Mozilla Observatory</h4>
                  <p className="text-xs text-muted-foreground mb-2">Comprehensive website security assessment from Mozilla's security team.</p>
                  <Badge variant="outline" className="text-xs">Free</Badge>
                </div>
              </a>
              <a
                href="https://haveibeenpwned.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
                data-testid="link-hibp"
              >
                <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                  <div className="flex items-start justify-between mb-2">
                    <SearchIcon className="w-8 h-8 text-red-500" />
                    <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h4 className="font-semibold text-sm mb-1">Have I Been Pwned</h4>
                  <p className="text-xs text-muted-foreground mb-2">Check if your email or domain has appeared in known data breaches.</p>
                  <Badge variant="outline" className="text-xs">Free</Badge>
                </div>
              </a>
            </div>
          </CardContent>
        </Card> </TabsContent> <TabsContent value="onboarding" className="space-y-6"> <OnboardingChecklist /> </TabsContent> <TabsContent value="templates" className="space-y-6"> <QuickStartTemplates /> </TabsContent> <TabsContent value="recommendations" className="space-y-6"> <SmartRecommendations /> </TabsContent> <TabsContent value="knowledge" className="space-y-6"> <KnowledgeBase /> </TabsContent> <TabsContent value="glossary" className="space-y-6"> <Glossary /> </TabsContent> </Tabs> <div className="pt-4 border-t"> <ContextualHelpPanel pageKey="guidance-center" /> </div> </div> );
}
