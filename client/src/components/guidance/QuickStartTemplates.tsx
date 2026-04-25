import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QuickStartTemplate } from "@shared/schema";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Heart,
  ShoppingCart,
  Cloud,
  Blocks,
  Globe,
  Clock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const industryIcons: Record<string, any> = {
  fintech: Building2,
  healthcare: Heart,
  retail: ShoppingCart,
  saas: Cloud,
  blockchain: Blocks,
  general: Globe,
};

const industries = [
  { id: "all", label: "All Industries" },
  { id: "fintech", label: "Fintech", icon: Building2 },
  { id: "healthcare", label: "Healthcare", icon: Heart },
  { id: "retail", label: "Retail", icon: ShoppingCart },
  { id: "saas", label: "SaaS", icon: Cloud },
  { id: "blockchain", label: "Blockchain", icon: Blocks },
  { id: "general", label: "General", icon: Globe },
];

export function QuickStartTemplates() {
  const [selectedIndustry, setSelectedIndustry] = useState("all");

  const { data: templates, isLoading } = useQuery<QuickStartTemplate[]>({
    queryKey: ["/api/guidance/templates"],
  });

  const filteredTemplates = templates?.filter((template) => {
    if (selectedIndustry === "all") return true;
    return template.industry === selectedIndustry;
  });

  const renderSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="flex flex-col h-full overflow-hidden">
          <CardHeader className="space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-6 w-3/4" />
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            <Skeleton className="h-20 w-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="space-y-8" data-testid="container-quick-start-templates">
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Quick Start Templates</h2>
        <p className="text-muted-foreground">
          Bootstrap your compliance program with industry-specific templates designed for speed and
          rigor.
        </p>
      </div>

      <Tabs
        defaultValue="all"
        value={selectedIndustry}
        onValueChange={setSelectedIndustry}
        className="w-full"
      >
        <TabsList className="flex flex-wrap h-auto p-1 gap-1 bg-muted/50">
          {industries.map((industry) => {
            const Icon = industry.icon;
            return (
              <TabsTrigger
                key={industry.id}
                value={industry.id}
                className="flex items-center gap-2 px-4 py-2"
                data-testid={`tab-industry-${industry.id}`}
              >
                {Icon && <Icon className="w-4 h-4" />}
                {industry.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <div className="mt-8">
          {isLoading ? (
            renderSkeleton()
          ) : filteredTemplates && filteredTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => {
                const Icon = industryIcons[template.industry] || Globe;
                return (
                  <Card
                    key={template.id}
                    className="flex flex-col h-full hover-elevate transition-all duration-200 group border-card-border"
                    data-testid={`card-template-${template.id}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          <Icon className="w-5 h-5" />
                        </div>
                        {template.estimatedSetupTime && (
                          <Badge
                            variant="secondary"
                            className="font-medium"
                            data-testid={`badge-setup-time-${template.id}`}
                          >
                            <Clock className="w-3 h-3 mr-1" />
                            {template.estimatedSetupTime}
                          </Badge>
                        )}
                      </div>
                      <div className="mt-4 space-y-1">
                        <CardTitle className="text-xl">{template.name}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {template.description}
                        </CardDescription>
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1">
                      <div className="space-y-4">
                        <div className="text-sm font-medium text-foreground/80">
                          Included in this template:
                        </div>
                        <ul className="grid grid-cols-1 gap-2">
                          {(template.policies as any[])?.slice(0, 3).map((policy, idx) => (
                            <li
                              key={idx}
                              className="flex items-center gap-2 text-sm text-muted-foreground"
                            >
                              <CheckCircle2 className="w-4 h-4 text-halogen-teal shrink-0" />
                              <span className="truncate">{policy.title}</span>
                            </li>
                          ))}
                          {(template.regulations as string[])?.slice(0, 2).map((reg, idx) => (
                            <li
                              key={idx}
                              className="flex items-center gap-2 text-sm text-muted-foreground"
                            >
                              <CheckCircle2 className="w-4 h-4 text-halogen-teal shrink-0" />
                              <span className="truncate">{reg} Compliance</span>
                            </li>
                          ))}
                          {(template.controls as any[])?.length > 0 && (
                            <li className="flex items-center gap-2 text-sm text-muted-foreground italic">
                              + {(template.controls as any[]).length} Security Controls
                            </li>
                          )}
                        </ul>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-4">
                      <Button
                        className="w-full justify-between"
                        data-testid={`button-use-template-${template.id}`}
                      >
                        Use Template
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center border rounded-xl border-dashed">
              <div className="p-4 rounded-full bg-muted mb-4">
                <Globe className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">No templates found</h3>
              <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                We couldn't find any templates for the selected industry. Try selecting a different
                category.
              </p>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}

export default QuickStartTemplates;
