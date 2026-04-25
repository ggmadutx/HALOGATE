import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Calculator,
  Building2,
  Globe,
  Activity,
  ArrowRight,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";

const companyTypes = [
  { value: "crypto_exchange", label: "Crypto Exchange" },
  { value: "defi_protocol", label: "DeFi Protocol" },
  { value: "nft_marketplace", label: "NFT Marketplace" },
  { value: "dao", label: "DAO" },
  { value: "custodian", label: "Custodian" },
  { value: "stablecoin_issuer", label: "Stablecoin Issuer" },
  { value: "traditional_finance", label: "Traditional Financial Institution" },
  { value: "payment_provider", label: "Payment Service Provider" },
  { value: "fintech_non_crypto", label: "FinTech (Non-Crypto)" },
];

const jurisdictions = [
  { value: "EU", label: "European Union" },
  { value: "UK", label: "United Kingdom" },
  { value: "US", label: "United States" },
  { value: "APAC", label: "Asia Pacific" },
];

const activities = [
  { value: "trading", label: "Trading" },
  { value: "custody", label: "Custody" },
  { value: "staking", label: "Staking" },
  { value: "lending", label: "Lending" },
  { value: "payments", label: "Payments" },
];

interface ComplianceResult {
  applicableRegulations: Array<{
    name: string;
    description: string;
    priority: "critical" | "high" | "medium";
  }>;
  estimatedControls: number;
  estimatedTimeline: {
    weeks: number;
    phases: Array<{ name: string; weeks: number }>;
  };
  recommendedTier: "Starter" | "Professional" | "Enterprise";
  tierReason: string;
  summary: {
    companyType: string;
    jurisdictionCount: number;
    activityCount: number;
    regulationCount: number;
    criticalRegulations: number;
  };
}

export default function ComplianceCalculator() {
  const [companyType, setCompanyType] = useState<string>("");
  const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [result, setResult] = useState<ComplianceResult | null>(null);
  const { toast } = useToast();

  const handleReset = () => {
    setCompanyType("");
    setSelectedJurisdictions([]);
    setSelectedActivities([]);
    setResult(null);
    toast({
      title: "Calculator Reset",
      description: "All selections have been cleared.",
    });
  };

  const calculateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/public/compliance-calculator", {
        companyType,
        jurisdictions: selectedJurisdictions,
        cryptoActivities: selectedActivities,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setResult(data.data);
        toast({
          title: "Assessment Complete",
          description: `Found${data.data.applicableRegulations.length}applicable regulations`,
        });
      } else {
        toast({
          title: "Calculation Error",
          description: "Unable to process your assessment",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Connection Error",
        description: "Failed to reach the server",
        variant: "destructive",
      });
    },
  });

  const toggleJurisdiction = (value: string) => {
    setSelectedJurisdictions((prev) =>
      prev.includes(value) ? prev.filter((j) => j !== value) : [...prev, value],
    );
  };

  const toggleActivity = (value: string) => {
    setSelectedActivities((prev) =>
      prev.includes(value) ? prev.filter((a) => a !== value) : [...prev, value],
    );
  };

  const isFormValid =
    companyType && selectedJurisdictions.length > 0 && selectedActivities.length > 0;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "high":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      case "medium":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "Enterprise":
        return "bg-primary/20 text-primary border-primary/30";
      case "Professional":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "Starter":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        {" "}
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          {" "}
          <Link href="/" data-testid="link-home">
            {" "}
            <div className="flex items-center gap-2 cursor-pointer hover-elevate rounded-md px-2 py-1">
              {" "}
              <Shield className="h-6 w-6 text-primary" />{" "}
              <span className="font-semibold text-lg">Halogate</span>{" "}
            </div>{" "}
          </Link>{" "}
          <div className="flex items-center gap-3">
            {" "}
            <ThemeToggle />{" "}
            <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
              {" "}
              <RotateCcw className="h-4 w-4 mr-2" /> Reset
            </Button>{" "}
            <Button asChild data-testid="button-header-demo">
              <Link href="/request-demo">Request Demo</Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {" "}
        <div className="text-center mb-12">
          {" "}
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            {" "}
            <Calculator className="h-3 w-3 mr-1" /> Free Assessment Tool
          </Badge>{" "}
          <h1 className="text-4xl font-bold tracking-tight mb-4"> Crypto Compliance Calculator</h1>{" "}
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get an instant estimate of your regulatory
          </p>{" "}
        </div>{" "}
        <div className="grid lg:grid-cols-2 gap-8">
          {" "}
          <Card className="border-border">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Building2 className="h-5 w-5 text-primary" /> Your Company Profile
              </CardTitle>{" "}
              <CardDescription>Tell us about your organization to get a</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label>Company Type</Label>{" "}
                <Select value={companyType} onValueChange={setCompanyType}>
                  {" "}
                  <SelectTrigger data-testid="select-company-type">
                    {" "}
                    <SelectValue placeholder="Select your company type" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    {companyTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {" "}
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <Label className="flex items-center gap-2">
                  {" "}
                  <Globe className="h-4 w-4 text-muted-foreground" /> Operating Jurisdictions
                </Label>{" "}
                <div className="grid grid-cols-2 gap-3">
                  {" "}
                  {jurisdictions.map((jurisdiction) => (
                    <label
                      key={jurisdiction.value}
                      className="flex items-center gap-3 p-3 rounded-md border border-border hover-elevate cursor-pointer"
                      data-testid={`checkbox-jurisdiction-${jurisdiction.value}`}
                    >
                      {" "}
                      <Checkbox
                        checked={selectedJurisdictions.includes(jurisdiction.value)}
                        onCheckedChange={() => toggleJurisdiction(jurisdiction.value)}
                      />{" "}
                      <span className="text-sm">{jurisdiction.label}</span>{" "}
                    </label>
                  ))}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <Label className="flex items-center gap-2">
                  {" "}
                  <Activity className="h-4 w-4 text-muted-foreground" /> Crypto Activities
                </Label>{" "}
                <div className="grid grid-cols-2 gap-3">
                  {" "}
                  {activities.map((activity) => (
                    <label
                      key={activity.value}
                      className="flex items-center gap-3 p-3 rounded-md border border-border hover-elevate cursor-pointer"
                      data-testid={`checkbox-activity-${activity.value}`}
                    >
                      {" "}
                      <Checkbox
                        checked={selectedActivities.includes(activity.value)}
                        onCheckedChange={() => toggleActivity(activity.value)}
                      />{" "}
                      <span className="text-sm">{activity.label}</span>{" "}
                    </label>
                  ))}
                </div>{" "}
              </div>{" "}
              <Button
                onClick={() => calculateMutation.mutate()}
                disabled={!isFormValid || calculateMutation.isPending}
                className="w-full"
                data-testid="button-calculate"
              >
                {" "}
                {calculateMutation.isPending ? (
                  "Calculating..."
                ) : (
                  <>
                    {" "}
                    Calculate Requirements
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </>
                )}
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {result ? (
            <div className="space-y-6">
              {" "}
              <Card className="border-primary/30 bg-primary/5">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <CardTitle className="text-lg">Recommended Plan</CardTitle>{" "}
                    <Badge className={getTierColor(result.recommendedTier)}>
                      {" "}
                      {result.recommendedTier}
                    </Badge>{" "}
                  </div>{" "}
                  <CardDescription>{result.tierReason}</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-3 gap-4 text-center">
                    {" "}
                    <div>
                      {" "}
                      <div className="text-2xl font-bold text-primary">
                        {result.estimatedControls}
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Controls Required</div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="text-2xl font-bold text-primary">
                        {result.estimatedTimeline.weeks}
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Weeks to Comply</div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="text-2xl font-bold text-primary">
                        {result.summary.regulationCount}
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Regulations</div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-5 w-5 text-amber-400" /> Applicable Regulations
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  {result.applicableRegulations.map((reg, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-md border border-border"
                      data-testid={`regulation-${reg.name}`}
                    >
                      {" "}
                      <div>
                        {" "}
                        <div className="font-medium">{reg.name}</div>{" "}
                        <div className="text-sm text-muted-foreground">{reg.description}</div>{" "}
                      </div>{" "}
                      <Badge variant="outline" className={getPriorityColor(reg.priority)}>
                        {" "}
                        {reg.priority}
                      </Badge>{" "}
                    </div>
                  ))}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg flex items-center gap-2">
                    {" "}
                    <Clock className="h-5 w-5 text-blue-400" /> Implementation Timeline
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  {result.estimatedTimeline.phases.map((phase, index) => (
                    <div key={index} className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span>{phase.name}</span>{" "}
                        <span className="text-muted-foreground">{phase.weeks} weeks</span>{" "}
                      </div>{" "}
                      <Progress
                        value={(phase.weeks / result.estimatedTimeline.weeks) * 100}
                        className="h-2"
                      />{" "}
                    </div>
                  ))}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="text-center space-y-4">
                    {" "}
                    <CheckCircle className="h-12 w-12 text-primary mx-auto" />{" "}
                    <div>
                      {" "}
                      <h3 className="text-xl font-semibold mb-2">
                        Ready for a Full Assessment?
                      </h3>{" "}
                      <p className="text-muted-foreground text-sm mb-4">
                        Get a compliance roadmap tailored to your specific
                      </p>{" "}
                    </div>{" "}
                    <Button
                      size="lg"
                      className="w-full"
                      asChild
                      data-testid="button-full-assessment"
                    >
                      <Link href="/request-demo">
                        {" "}
                        Get Full Assessment
                        <ChevronRight className="h-4 w-4 ml-2" />{" "}
                      </Link>
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>
          ) : (
            <div className="flex items-center justify-center">
              {" "}
              <Card className="border-dashed border-2 bg-card/50 w-full">
                {" "}
                <CardContent className="py-16 text-center">
                  {" "}
                  <Calculator className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />{" "}
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">
                    {" "}
                    Your Results Will Appear Here
                  </h3>{" "}
                  <p className="text-sm text-muted-foreground/60">Fill out the form</p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>
          )}
        </div>{" "}
      </main>{" "}
      <footer className="border-t border-border mt-20 py-8">
        {" "}
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          {" "}
          <p>
            This calculator provides estimates based on general regulatory requirements. For a
            assessment, please{" "}
            <Link href="/request-demo" className="text-primary hover:underline">
              request a demo
            </Link>
            .
          </p>{" "}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}
