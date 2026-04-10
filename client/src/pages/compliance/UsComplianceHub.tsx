import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MapPin,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Download,
  RefreshCw,
  Scale,
  Building2,
  DollarSign,
  Activity,
  ExternalLink,
  Info,
  Landmark,
  Flag,
  Fingerprint,
  Cpu,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const US_TABS = [
  { value: "licenses", label: "License Tracker", icon: MapPin },
  { value: "aml", label: "BSA / AML Program", icon: Shield },
  { value: "irs", label: "IRS Reporting", icon: FileText },
  { value: "classification", label: "Asset Classification", icon: Scale },
] as const;

interface StateLicense {
  state: string;
  abbr: string;
  licenseType: string;
  status: "licensed" | "in-review" | "renewal-due" | "pending" | "not-required" | "not-applied";
  expiryDate?: string;
  daysUntilRenewal?: number;
  notes?: string;
}

const stateData: StateLicense[] = [
  { state: "New York", abbr: "NY", licenseType: "BitLicense (NYDFS)", status: "in-review", notes: "Application submitted Q3 2025. Awaiting NYDFS response." },
  { state: "California", abbr: "CA", licenseType: "MTL", status: "licensed", expiryDate: "2026-08-15", daysUntilRenewal: 125 },
  { state: "Texas", abbr: "TX", licenseType: "MTL", status: "licensed", expiryDate: "2026-04-01", daysUntilRenewal: 10 },
  { state: "Florida", abbr: "FL", licenseType: "MTL", status: "renewal-due", expiryDate: "2026-05-01", daysUntilRenewal: 21 },
  { state: "Illinois", abbr: "IL", licenseType: "MTL (Transmitter of Money)", status: "pending", notes: "Application filed. IDFPR review in progress." },
  { state: "Wyoming", abbr: "WY", licenseType: "SPDI Charter (no MTL req.)", status: "not-required", notes: "Wyoming SPDI provides federal-like exemption." },
  { state: "Arizona", abbr: "AZ", licenseType: "MTL", status: "licensed", expiryDate: "2026-09-30", daysUntilRenewal: 170 },
  { state: "Washington", abbr: "WA", licenseType: "MTL", status: "licensed", expiryDate: "2026-07-01", daysUntilRenewal: 82 },
];

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  "licensed": { label: "Licensed", color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle2 },
  "in-review": { label: "In Review", color: "text-blue-700 dark:text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", icon: Clock },
  "renewal-due": { label: "Renewal Due", color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", icon: AlertTriangle },
  "pending": { label: "Pending", color: "text-purple-700 dark:text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", icon: Clock },
  "not-required": { label: "Not Required", color: "text-gray-600 dark:text-gray-400", bg: "bg-gray-500/10 border-gray-200", icon: CheckCircle2 },
  "not-applied": { label: "Not Applied", color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10 border-red-500/20", icon: AlertTriangle },
};

const amlPillars = [
  { id: "policies", name: "Written Policies & Procedures", status: "complete", evidence: 12, required: 12, owner: "Compliance Team" },
  { id: "cco", name: "Designated Compliance Officer", status: "complete", evidence: 3, required: 3, owner: "Compliance Lead" },
  { id: "training", name: "Ongoing Employee Training", status: "partial", evidence: 7, required: 10, owner: "People Ops" },
  { id: "audit", name: "Independent Testing / Audit", status: "partial", evidence: 2, required: 5, owner: "Internal Audit" },
  { id: "cdd", name: "Customer Due Diligence (CDD)", status: "partial", evidence: 14, required: 18, owner: "KYC Team" },
];

const irsItems = [
  { id: "1099-da-reg", name: "1099-DA Final Regulations Review", status: "complete", dueDate: "2025-07-01", notes: "IRS final rule effective for 2025 tax year" },
  { id: "custodian-id", name: "Identify Custodial Broker Classification", status: "complete", dueDate: "2025-07-01", notes: "Confirmed custodial broker status under §6045" },
  { id: "reporting-sys", name: "1099-DA Reporting System Setup", status: "in-progress", dueDate: "2026-01-15", notes: "Integrating with tax reporting provider" },
  { id: "cost-basis", name: "Cost Basis Accounting Method Selection", status: "pending", dueDate: "2026-01-15", notes: "HIFO/FIFO/Specific ID policy decision needed" },
];

export default function UsComplianceHub() {
  const { toast } = useToast();
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationResults, setClassificationResults] = useState<any>(null);

  const runGriotClassifier = () => {
    setIsClassifying(true);
    setClassificationResults(null);
    
    setTimeout(() => {
      setIsClassifying(false);
      setClassificationResults({
        assetName: "Halogate Utility Token (HALO)",
        fit21Status: "Digital Commodity",
        howeyScore: 28,
        anchored: true,
        merkleRoot: "0x8f3a...b2e1",
        justification: "Decentralization threshold met according to FIT21 Section 402(a). Governance is sufficiently distributed."
      });
      toast({
        title: "Asset Classification Complete",
        description: "HALO token classified as Digital Commodity. Result anchored to Bitcoin.",
      });
    }, 3000);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-us-compliance-hub">
      <Tabs defaultValue="licenses" className="flex flex-col flex-1">
        <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0">
          <div className="flex items-center gap-2 px-4 lg:px-6 pt-4 pb-1">
            <div className="p-1.5 rounded-lg bg-primary/10 shrink-0">
              <Flag className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">US Compliance Hub</h1>
              <p className="text-xs text-muted-foreground">Manage MTLs, AML Program, IRS Reporting, and Asset Classification.</p>
            </div>
          </div>
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            {US_TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger
                key={value}
                value={value}
                data-testid={`tab-us-${value}`}
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="licenses" className="flex-1 m-0 overflow-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">State License Tracker</h2>
                <p className="text-sm text-muted-foreground">Monitoring Money Transmitter Licenses (MTL) and BitLicenses across 50 states.</p>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Sync NMLS
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card><CardContent className="pt-6"><div className="text-2xl font-bold text-emerald-600">5</div><div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Licensed</div></CardContent></Card>
              <Card><CardContent className="pt-6"><div className="text-2xl font-bold text-blue-600">3</div><div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">In Review</div></CardContent></Card>
              <Card><CardContent className="pt-6"><div className="text-2xl font-bold text-amber-600">1</div><div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Renewal Due</div></CardContent></Card>
              <Card><CardContent className="pt-6"><div className="text-2xl font-bold text-red-600">41</div><div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Not Applied</div></CardContent></Card>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Jurisdiction</TableHead>
                    <TableHead>License Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Expiry / Renewal</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stateData.map((s) => {
                    const cfg = statusConfig[s.status];
                    const StatusIcon = cfg.icon;
                    return (
                      <TableRow key={s.abbr}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-4 bg-muted rounded-sm flex items-center justify-center text-[10px] font-bold">{s.abbr}</span>
                            {s.state}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">{s.licenseType}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`gap-1.5 ${cfg.bg} ${cfg.color} border-transparent`}>
                            <StatusIcon className="h-3 w-3" />
                            {cfg.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          {s.expiryDate ? (
                            <div className="flex flex-col">
                              <span>{s.expiryDate}</span>
                              <span className={`text-[10px] ${s.daysUntilRenewal && s.daysUntilRenewal < 30 ? "text-red-500 font-medium" : "text-muted-foreground"}`}>
                                {s.daysUntilRenewal} days remaining
                              </span>
                            </div>
                          ) : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Info className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="aml" className="flex-1 m-0 overflow-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">BSA / AML Program Compliance</h2>
                <p className="text-sm text-muted-foreground">Managing the 5 Pillars of AML compliance for digital asset service providers.</p>
              </div>
              <Button size="sm" className="gap-2 bg-emerald-600 hover:bg-emerald-700">
                <Shield className="h-4 w-4" />
                Run Compliance Scan
              </Button>
            </div>

            <div className="space-y-4">
              {amlPillars.map((pillar) => (
                <Card key={pillar.id}>
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {pillar.status === "complete" ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Clock className="h-5 w-5 text-amber-500" />}
                      <div>
                        <p className="text-sm font-semibold">{pillar.name}</p>
                        <p className="text-xs text-muted-foreground">Owner: {pillar.owner}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-xs font-medium">{pillar.evidence}/{pillar.required} evidence items</p>
                        <Progress value={(pillar.evidence / pillar.required) * 100} className="h-1.5 w-24 mt-1" />
                      </div>
                      <Button variant="ghost" size="sm">Manage</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="irs" className="flex-1 m-0 overflow-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">IRS 1099-DA Regulatory Prep</h2>
                <p className="text-sm text-muted-foreground">Milestones for the §6045 digital asset reporting requirements.</p>
              </div>
              <Badge variant="outline" className="text-amber-600 border-amber-300">Active Phase: Implementation</Badge>
            </div>

            <div className="relative border-l-2 border-muted ml-3 pl-8 space-y-8 py-2">
              {irsItems.map((item) => (
                <div key={item.id} className="relative">
                  <div className={`absolute -left-[41px] top-0 h-6 w-6 rounded-full border-4 border-background flex items-center justify-center ${item.status === "complete" ? "bg-emerald-500" : item.status === "in-progress" ? "bg-blue-500" : "bg-muted"}`}>
                    {item.status === "complete" && <CheckCircle2 className="h-3 w-3 text-white" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">{item.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{item.notes}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <Badge variant="secondary" className="text-[10px]">Due: {item.dueDate}</Badge>
                      <Button variant="link" size="sm" className="h-auto p-0 text-xs">View evidence</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="classification" className="flex-1 m-0 overflow-auto p-6">
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">Griot Asset Classifier</h2>
              <p className="text-muted-foreground">Autonomous FIT21 & Howey Test analysis with Bitcoin anchoring.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-2 border-dashed border-muted group hover:border-primary/50 transition-colors cursor-pointer" onClick={runGriotClassifier}>
                <CardContent className="flex flex-col items-center justify-center py-10 space-y-4">
                  <div className={`p-4 rounded-full ${isClassifying ? "bg-primary/20 animate-pulse" : "bg-primary/10"}`}>
                    <Cpu className={`h-8 w-8 text-primary ${isClassifying ? "animate-spin" : ""}`} />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold">{isClassifying ? "Classifying..." : "Run New Assessment"}</p>
                    <p className="text-xs text-muted-foreground">Analyze smart contracts & governance</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Fingerprint className="h-4 w-4 text-primary" />
                    Integrity Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Blockchain Anchoring</span>
                      <Badge variant="outline" className="text-emerald-600 border-emerald-500/20 bg-emerald-500/5">Active (BTC)</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Proof Generation</span>
                      <Badge variant="outline" className="text-blue-600 border-blue-500/20 bg-blue-500/5">Zero-Knowledge</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <AnimatePresence>
              {classificationResults && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <Card className="border-primary/20 bg-primary/5">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Zap className="h-5 w-5 text-amber-500 fill-amber-500" />
                          {classificationResults.assetName}
                        </CardTitle>
                        <Badge className="bg-primary text-white">{classificationResults.fit21Status}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Howey Score (0-100)</p>
                          <div className="flex items-center gap-2">
                            <Progress value={classificationResults.howeyScore} className="h-2 flex-1" />
                            <span className="text-sm font-bold">{classificationResults.howeyScore}</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Anchored Proof</p>
                          <p className="text-xs font-mono bg-background p-1 rounded border border-border truncate">{classificationResults.merkleRoot}</p>
                        </div>
                      </div>
                      <div className="p-3 bg-background rounded border border-border">
                        <p className="text-xs font-bold mb-1">Griot Reasoning Trace:</p>
                        <p className="text-xs italic text-muted-foreground">{classificationResults.justification}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
