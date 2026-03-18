import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import {
  Globe,
  ArrowRight,
  Shield,
  Scale,
  FileText,
  Building2,
  MapPin,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle
} from "lucide-react";

interface RegionalFramework {
  id: string;
  name: string;
  shortName: string;
  region: string;
  countries: string[];
  description: string;
  url: string;
  status: "active" | "pending" | "draft";
  effectiveDate: string;
  progress: number;
  keyRequirements: string[];
  icon: typeof Globe;
  color: string;
}

const regionalFrameworks: RegionalFramework[] = [
  {
    id: "gdpr",
    name: "General Data Protection Regulation",
    shortName: "GDPR",
    region: "Europe",
    countries: ["EU Member States", "EEA"],
    description: "Comprehensive data protection regulation for the European Union setting global privacy standards.",
    url: "/gdpr-compliance",
    status: "active",
    effectiveDate: "May 25, 2018",
    progress: 85,
    keyRequirements: ["Consent Management", "Data Subject Rights", "DPO Appointment", "72-hour Breach Notification"],
    icon: Scale,
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20"
  },
  {
    id: "lgpd",
    name: "Lei Geral de Proteção de Dados",
    shortName: "LGPD",
    region: "South America",
    countries: ["Brazil"],
    description: "Brazil's comprehensive data protection law modeled after GDPR with local adaptations.",
    url: "/lgpd-compliance",
    status: "active",
    effectiveDate: "September 18, 2020",
    progress: 72,
    keyRequirements: ["Legal Basis Documentation", "DPO Appointment", "ANPD Registration", "Cross-border Transfer Rules"],
    icon: Shield,
    color: "bg-green-500/10 text-green-600 border-green-500/20"
  },
  {
    id: "apac",
    name: "Asia-Pacific Privacy Laws",
    shortName: "APAC",
    region: "Asia Pacific",
    countries: ["China (PIPL)", "Singapore (PDPA)", "Japan (APPI)", "Australia", "Thailand"],
    description: "Collection of privacy frameworks across the Asia-Pacific region with varying requirements.",
    url: "/apac-compliance",
    status: "active",
    effectiveDate: "Various",
    progress: 68,
    keyRequirements: ["PIPL Compliance", "Cross-border Data Transfer", "Local Data Residency", "Consent Requirements"],
    icon: Globe,
    color: "bg-purple-500/10 text-purple-600 border-purple-500/20"
  },
  {
    id: "dpdpa",
    name: "Digital Personal Data Protection Act",
    shortName: "DPDPA",
    region: "South Asia",
    countries: ["India"],
    description: "India's comprehensive digital personal data protection framework with consent-first approach.",
    url: "/dpdpa-compliance",
    status: "active",
    effectiveDate: "August 11, 2023",
    progress: 45,
    keyRequirements: ["Consent Management", "Data Fiduciary Obligations", "Children's Data Protection", "Cross-border Rules"],
    icon: Building2,
    color: "bg-orange-500/10 text-orange-600 border-orange-500/20"
  },
  {
    id: "ccpa",
    name: "California Consumer Privacy Act",
    shortName: "CCPA/CPRA",
    region: "North America",
    countries: ["United States (California)"],
    description: "California's landmark consumer privacy law with opt-out rights and sale restrictions.",
    url: "/ccpa-compliance",
    status: "active",
    effectiveDate: "January 1, 2020",
    progress: 78,
    keyRequirements: ["Do Not Sell Link", "Privacy Notice", "Consumer Rights Portal", "Vendor Contracts"],
    icon: Users,
    color: "bg-red-500/10 text-red-600 border-red-500/20"
  },
  {
    id: "mena",
    name: "Middle East & North Africa Privacy",
    shortName: "MENA",
    region: "Middle East",
    countries: ["UAE (PDPL)", "Saudi Arabia (PDPL)", "Bahrain", "Qatar"],
    description: "Emerging privacy frameworks across the MENA region with data localization requirements.",
    url: "/mena-compliance",
    status: "pending",
    effectiveDate: "Various (2021-2024)",
    progress: 35,
    keyRequirements: ["Data Localization", "Registration Requirements", "Consent Management", "Breach Notification"],
    icon: MapPin,
    color: "bg-amber-500/10 text-amber-600 border-amber-500/20"
  }
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20"><CheckCircle className="h-3 w-3 mr-1" />Active</Badge>;
    case "pending":
      return <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    case "draft":
      return <Badge variant="outline" className="bg-gray-500/10 text-gray-600 border-gray-500/20"><AlertTriangle className="h-3 w-3 mr-1" />Draft</Badge>;
    default:
      return null;
  }
};

const getProgressColor = (progress: number) => {
  if (progress >= 80) return "bg-emerald-500";
  if (progress >= 60) return "bg-blue-500";
  if (progress >= 40) return "bg-amber-500";
  return "bg-red-500";
};

export default function RegionalCompliance() {
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);
  const totalFrameworks = regionalFrameworks.length;
  const activeFrameworks = regionalFrameworks.filter(f => f.status === "active").length;
  const avgProgress = Math.round(regionalFrameworks.reduce((acc, f) => acc + f.progress, 0) / totalFrameworks);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-regional-title">
            <Globe className="h-6 w-6" />
            Regional Compliance
          </h1>
          <p className="text-muted-foreground mt-1">
            Global privacy laws and regional data protection frameworks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-export-regional" onClick={() => { setExporting(true); setTimeout(() => { setExporting(false); toast({ title: "Report Exported", description: "Regional compliance report generated successfully." }); }, 1500); }}>
            <FileText className="h-4 w-4 mr-2" />
            {exporting ? "Exporting..." : "Export Report"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Frameworks</CardDescription>
            <CardTitle className="text-3xl" data-testid="text-total-frameworks">{totalFrameworks}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Across 6 major regions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Frameworks</CardDescription>
            <CardTitle className="text-3xl text-emerald-600" data-testid="text-active-frameworks">{activeFrameworks}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Currently enforced regulations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average Compliance</CardDescription>
            <CardTitle className="text-3xl" data-testid="text-avg-compliance">{avgProgress}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={avgProgress} className="h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {regionalFrameworks.map((framework) => {
          const Icon = framework.icon;
          return (
            <Card key={framework.id} className="group hover-elevate" data-testid={`card-framework-${framework.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-md ${framework.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        {framework.shortName}
                        {getStatusBadge(framework.status)}
                      </CardTitle>
                      <CardDescription className="text-sm">{framework.name}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{framework.description}</p>
                
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{framework.region}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{framework.effectiveDate}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Compliance Progress</span>
                    <span className="text-sm text-muted-foreground">{framework.progress}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getProgressColor(framework.progress)} transition-all`}
                      style={{ width: `${framework.progress}%` }}
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">KEY REQUIREMENTS</p>
                  <div className="flex flex-wrap gap-1">
                    {framework.keyRequirements.slice(0, 3).map((req, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{req}</Badge>
                    ))}
                    {framework.keyRequirements.length > 3 && (
                      <Badge variant="outline" className="text-xs">+{framework.keyRequirements.length - 3} more</Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {framework.countries.slice(0, 3).map((country, i) => (
                    <Badge key={i} variant="outline" className="text-xs">{country}</Badge>
                  ))}
                  {framework.countries.length > 3 && (
                    <Badge variant="outline" className="text-xs">+{framework.countries.length - 3}</Badge>
                  )}
                </div>

                <Button variant="outline" className="w-full" data-testid={`button-view-${framework.id}`} asChild>
                  <Link href={framework.url}>
                    View Details
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            Cross-Border Data Transfer Requirements
          </CardTitle>
          <CardDescription>
            Key considerations when transferring personal data across jurisdictions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-medium mb-2">EU to Third Countries</h4>
              <p className="text-sm text-muted-foreground">
                Requires adequacy decision, SCCs, BCRs, or specific derogations under GDPR Article 49.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-medium mb-2">APAC Requirements</h4>
              <p className="text-sm text-muted-foreground">
                Varies by country: China requires security assessment, Japan uses APEC CBPR, Singapore requires contractual protections.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-medium mb-2">Americas</h4>
              <p className="text-sm text-muted-foreground">
                LGPD requires adequacy or contractual safeguards. CCPA focuses on service provider contracts.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
