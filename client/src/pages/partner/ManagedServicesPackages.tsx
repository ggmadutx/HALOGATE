import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  ClipboardCheck,
  AlertTriangle,
  FileText,
  Scale,
  Users,
  CheckCircle2,
  Mail,
  Globe,
  Building2,
  Zap,
  Clock,
  Calendar,
  HeadphonesIcon,
  Download,
  Database,
  Loader2,
  Package,
  History,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PartnerBrandingConfig {
  id: string;
  partnerId: string;
  partnerCode: string;
  logoUrl: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  companyName: string;
  contactEmail: string | null;
  customDomain: string | null;
  showPoweredBy: boolean;
  isActive: boolean;
}

interface ManagedClient {
  id: string;
  resellerId: string;
  clientName: string;
  clientType: string | null;
  industry: string | null;
  primaryContactEmail: string | null;
  status: string | null;
}

interface ExportRecord {
  id: string;
  orgProfileId: string;
  requestedBy: string;
  requestedByRole: string | null;
  partnerId: string | null;
  serviceType: string | null;
  status: string;
  exportFormat: string;
  categories: string[] | null;
  totalRecords: number | null;
  fileSizeBytes: number | null;
  fileChecksum: string | null;
  downloadCount: number | null;
  expiresAt: string | null;
  completedAt: string | null;
  createdAt: string | null;
}

interface ServicePackage {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  features: string[];
  workflowMode: string;
  deliverables: string[];
  categories: string[];
}

const SERVICE_CATEGORY_MAP: Record<string, string[]> = {
  "audit-prep": ["controls", "evidence", "audit_findings", "assessments", "documents"],
  "incident-response": ["incidents", "bcdr", "documents", "audit_findings"],
  "dsar-processing": ["dsar_history", "consent_records", "data_inventory"],
  "policy-review": ["policies", "documents", "risk_assessments"],
  "vendor-assessment": ["vendor_registry", "risk_assessments", "controls"],
};

const servicePackages: ServicePackage[] = [
  {
    id: "audit-prep",
    title: "Audit Prep Sprints",
    subtitle: "Monthly Retainer",
    description: "Proactive audit preparation service",
    icon: ClipboardCheck,
    iconBg: "bg-blue-100 dark:bg-blue-900/30",
    iconColor: "text-blue-600 dark:text-blue-400",
    workflowMode: "Audit Prep Mode",
    features: [
      "Dedicated audit preparation specialist",
      "Monthly control testing and evidence collection",
      "Pre-audit readiness assessments",
      "Gap remediation tracking and support",
      "Auditor liaison and communication support",
      "Real-time progress dashboards",
    ],
    deliverables: [
      "Monthly readiness reports",
      "Evidence package preparation",
      "Control effectiveness testing results",
      "Remediation roadmaps",
    ],
    categories: SERVICE_CATEGORY_MAP["audit-prep"],
  },
  {
    id: "incident-response",
    title: "Incident Response Hotline",
    subtitle: "24/7 Premium Support",
    description: "Round-the-clock incident response support when you need it",
    icon: AlertTriangle,
    iconBg: "bg-red-100 dark:bg-red-900/30",
    iconColor: "text-red-600 dark:text-red-400",
    workflowMode: "Incident Response Mode",
    features: [
      "24/7 emergency hotline access",
      "Immediate incident triage and assessment",
      "Breach notification guidance",
      "Regulatory communication support",
      "Forensic investigation coordination",
      "Post-incident review and lessons learned",
    ],
    deliverables: [
      "Incident response playbooks",
      "Breach notification templates",
      "Regulatory filing assistance",
      "Incident post-mortem reports",
    ],
    categories: SERVICE_CATEGORY_MAP["incident-response"],
  },
  {
    id: "dsar-processing",
    title: "DSAR Processing Service",
    subtitle: "Managed Data Requests",
    description: "End-to-end management of Data Subject Access Requests (DSARs)",
    icon: FileText,
    iconBg: "bg-teal-100 dark:bg-teal-900/30",
    iconColor: "text-teal-600 dark:text-teal-400",
    workflowMode: "DSAR Processing Mode",
    features: [
      "Request intake and identity verification",
      "Cross-system data discovery",
      "Response package preparation",
      "SLA tracking and escalation",
      "Exemption analysis and documentation",
      "Audit trail and compliance reporting",
    ],
    deliverables: [
      "DSAR response packages",
      "Processing time reports",
      "Compliance metrics dashboards",
      "Annual DSAR summaries",
    ],
    categories: SERVICE_CATEGORY_MAP["dsar-processing"],
  },
  {
    id: "policy-review",
    title: "Policy Review Cycles",
    subtitle: "Quarterly Governance",
    description: "Structured quarterly reviews of your privacy and security",
    icon: Scale,
    iconBg: "bg-purple-100 dark:bg-purple-900/30",
    iconColor: "text-purple-600 dark:text-purple-400",
    workflowMode: "Policy Review Mode",
    features: [
      "Quarterly policy health assessments",
      "Regulatory change impact analysis",
      "Policy update recommendations",
      "Stakeholder review coordination",
      "Version control and approval workflows",
      "Policy training material updates",
    ],
    deliverables: [
      "Quarterly policy assessment reports",
      "Updated policy documents",
      "Change log documentation",
      "Compliance attestations",
    ],
    categories: SERVICE_CATEGORY_MAP["policy-review"],
  },
  {
    id: "vendor-assessment",
    title: "Vendor Assessment Program",
    subtitle: "Third-Party Risk Management",
    description: "vendor risk management service covering initial assessments, ongoing",
    icon: Users,
    iconBg: "bg-amber-100 dark:bg-amber-900/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    workflowMode: "Vendor Assessment Mode",
    features: [
      "New vendor security assessments",
      "Annual vendor re-certifications",
      "Continuous risk monitoring",
      "Contract compliance reviews",
      "Vendor risk scoring and tiering",
      "Subprocessor management",
    ],
    deliverables: [
      "Vendor risk assessment reports",
      "Risk register updates",
      "Vendor compliance dashboards",
      "Due diligence documentation",
    ],
    categories: SERVICE_CATEGORY_MAP["vendor-assessment"],
  },
];

function formatFileSize(bytes: number | null): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusBadgeVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "ready":
    case "downloaded":
      return "default";
    case "aggregating":
    case "requested":
      return "secondary";
    case "failed":
    case "expired":
      return "destructive";
    default:
      return "outline";
  }
}

function ExportRequestDialog({
  pkg,
  open,
  onOpenChange,
}: {
  pkg: ServicePackage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const { toast } = useToast();

  const { data: clients = [], isLoading: clientsLoading } = useQuery<ManagedClient[]>({
    queryKey: ["/api/partner/exports/clients"],
    enabled: open,
  });

  const createExport = useMutation({
    mutationFn: async (data: { clientId: string; serviceType: string }) => {
      const res = await apiRequest("POST", "/api/partner/exports", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Export Requested",
        description: `${pkg.title}data export has been initiated. It`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/partner/exports"] });
      onOpenChange(false);
      setSelectedClientId("");
    },
    onError: (error: any) => {
      toast({
        title: "Export Failed",
        description: error.message || "Failed to create export request.",
        variant: "destructive",
      });
    },
  });

  const Icon = pkg.icon;
  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="sm:max-w-lg" data-testid={`dialog-export-${pkg.id}`}>
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle className="flex items-center gap-3">
            {" "}
            <div className={cn("p-2 rounded-lg", pkg.iconBg)}>
              {" "}
              <Icon className={cn("h-5 w-5", pkg.iconColor)} />{" "}
            </div>{" "}
            {pkg.title} Export
          </DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Request a data export for your client containing {pkg.categories.length} data categories
            relevant to this service.
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4 py-4">
          {" "}
          <div className="space-y-2">
            {" "}
            <label className="text-sm font-medium">Select Client</label>{" "}
            {clientsLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : clients.length === 0 ? (
              <p className="text-sm text-muted-foreground">No managed clients found.</p>
            ) : (
              <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                {" "}
                <SelectTrigger data-testid="select-client">
                  {" "}
                  <SelectValue placeholder="Choose a client..." />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {clients.map((client) => (
                    <SelectItem
                      key={client.id}
                      value={client.id}
                      data-testid={`option-client-${client.id}`}
                    >
                      {" "}
                      {client.clientName}
                      {client.industry ? ` (${client.industry})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>
            )}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <label className="text-sm font-medium">Data Categories</label>{" "}
            <div className="flex flex-wrap gap-1.5">
              {" "}
              {pkg.categories.map((cat) => (
                <Badge key={cat} variant="outline" className="text-xs capitalize">
                  {" "}
                  {cat.replace(/_/g, " ")}
                </Badge>
              ))}
            </div>{" "}
          </div>{" "}
          {selectedClient && (
            <Card className="bg-muted/50">
              {" "}
              <CardContent className="pt-4 pb-3 space-y-1">
                {" "}
                <p className="text-sm font-medium">{selectedClient.clientName}</p>{" "}
                {selectedClient.industry && (
                  <p className="text-xs text-muted-foreground">
                    Industry: {selectedClient.industry}
                  </p>
                )}
                {selectedClient.primaryContactEmail && (
                  <p className="text-xs text-muted-foreground">
                    Contact: {selectedClient.primaryContactEmail}
                  </p>
                )}
              </CardContent>{" "}
            </Card>
          )}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-export"
          >
            {" "}
            Cancel
          </Button>{" "}
          <Button
            onClick={() => createExport.mutate({ clientId: selectedClientId, serviceType: pkg.id })}
            disabled={!selectedClientId || createExport.isPending}
            data-testid="button-submit-export"
          >
            {" "}
            {createExport.isPending ? (
              <>
                {" "}
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Requesting...
              </>
            ) : (
              <>
                {" "}
                <Database className="h-4 w-4 mr-2" /> Request Export
              </>
            )}
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function ServicePackageCard({
  pkg,
  onRequestExport,
}: {
  pkg: ServicePackage;
  onRequestExport: (pkg: ServicePackage) => void;
}) {
  const Icon = pkg.icon;

  return (
    <Card className="flex flex-col h-full hover-elevate" data-testid={`card-service-${pkg.id}`}>
      {" "}
      <CardHeader className="pb-4">
        {" "}
        <div className="flex items-start justify-between gap-4">
          {" "}
          <div className={cn("p-3 rounded-lg", pkg.iconBg)}>
            {" "}
            <Icon className={cn("h-6 w-6", pkg.iconColor)} />{" "}
          </div>{" "}
          <Badge variant="outline" className="text-xs whitespace-nowrap">
            {" "}
            {pkg.subtitle}
          </Badge>{" "}
        </div>{" "}
        <CardTitle className="mt-4 text-xl">{pkg.title}</CardTitle>{" "}
        <CardDescription className="text-sm leading-relaxed">
          {" "}
          {pkg.description}
        </CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="flex-1 space-y-6">
        {" "}
        <div>
          {" "}
          <div className="flex items-center gap-2 mb-3">
            {" "}
            <Zap className="h-4 w-4 text-primary" />{" "}
            <span className="text-sm font-semibold">Powered by {pkg.workflowMode}</span>{" "}
          </div>{" "}
        </div>{" "}
        <div>
          {" "}
          <h4 className="text-sm font-semibold mb-3">What's Included</h4>{" "}
          <ul className="space-y-2">
            {" "}
            {pkg.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />{" "}
                <span>{feature}</span>{" "}
              </li>
            ))}
          </ul>{" "}
        </div>{" "}
        <div>
          {" "}
          <h4 className="text-sm font-semibold mb-3">Key Deliverables</h4>{" "}
          <div className="flex flex-wrap gap-2">
            {" "}
            {pkg.deliverables.map((deliverable, idx) => (
              <Badge key={idx} variant="secondary" className="text-xs">
                {" "}
                {deliverable}
              </Badge>
            ))}
          </div>{" "}
        </div>{" "}
        <div>
          {" "}
          <h4 className="text-sm font-semibold mb-3">Data Categories</h4>{" "}
          <div className="flex flex-wrap gap-1.5">
            {" "}
            {pkg.categories.map((cat) => (
              <Badge key={cat} variant="outline" className="text-xs capitalize">
                {" "}
                {cat.replace(/_/g, " ")}
              </Badge>
            ))}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
      <CardFooter className="flex flex-col gap-3 pt-6 border-t">
        {" "}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {" "}
          <Shield className="h-3 w-3" /> <span>Powered by Halogate</span>{" "}
        </div>{" "}
        <Button
          className="w-full"
          onClick={() => onRequestExport(pkg)}
          data-testid={`button-export-${pkg.id}`}
        >
          {" "}
          <Database className="h-4 w-4 mr-2" /> Request Client Data Export
        </Button>{" "}
      </CardFooter>{" "}
    </Card>
  );
}

function ExportHistorySection() {
  const { data: exports = [], isLoading } = useQuery<ExportRecord[]>({
    queryKey: ["/api/partner/exports"],
  });

  const { data: clients = [] } = useQuery<ManagedClient[]>({
    queryKey: ["/api/partner/exports/clients"],
  });

  const clientMap = new Map(clients.map((c) => [c.id, c.clientName]));

  const serviceNameMap: Record<string, string> = {
    "audit-prep": "Audit Prep",
    "incident-response": "Incident Response",
    "dsar-processing": "DSAR Processing",
    "policy-review": "Policy Review",
    "vendor-assessment": "Vendor Assessment",
  };

  if (isLoading) {
    return (
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <Skeleton className="h-6 w-48" />{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-3">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <Card data-testid="card-export-history">
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="p-2 rounded-lg bg-primary/10">
            {" "}
            <History className="h-5 w-5 text-primary" />{" "}
          </div>{" "}
          <div>
            {" "}
            <CardTitle className="text-xl">Export History</CardTitle>{" "}
            <CardDescription>
              {" "}
              {exports.length} export{exports.length !== 1 ? "s" : ""} across your managed clients
            </CardDescription>{" "}
          </div>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {exports.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {" "}
            <Package className="h-10 w-10 mx-auto mb-3 opacity-40" />{" "}
            <p className="text-sm">
              No exports yet. Request a data export from any service package above.
            </p>{" "}
          </div>
        ) : (
          <div className="overflow-x-auto">
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Client</TableHead> <TableHead>Service</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Records</TableHead>{" "}
                  <TableHead>Size</TableHead> <TableHead>Requested</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {exports.map((exp) => (
                  <TableRow key={exp.id} data-testid={`row-export-${exp.id}`}>
                    {" "}
                    <TableCell className="font-medium">
                      {" "}
                      {clientMap.get(exp.orgProfileId) || exp.orgProfileId}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="outline" className="text-xs">
                        {" "}
                        {serviceNameMap[exp.serviceType || ""] || exp.serviceType || "Custom"}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={statusBadgeVariant(exp.status)}
                        className="text-xs capitalize"
                      >
                        {" "}
                        {exp.status}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground">
                      {" "}
                      {exp.totalRecords ?? "—"}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground">
                      {" "}
                      {formatFileSize(exp.fileSizeBytes)}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground text-xs">
                      {" "}
                      {formatDate(exp.createdAt)}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      {(exp.status === "ready" || exp.status === "downloaded") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          data-testid={`button-download-${exp.id}`}
                        >
                          <a href={`/api/partner/exports/${exp.id}/download`}>
                            {" "}
                            <Download className="h-4 w-4 mr-1" /> Download
                          </a>
                        </Button>
                      )}
                      {(exp.status === "requested" || exp.status === "aggregating") && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          {" "}
                          <Loader2 className="h-3 w-3 animate-spin" /> Processing
                        </div>
                      )}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function PartnerContactSection({ branding }: { branding: PartnerBrandingConfig | null }) {
  if (!branding) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-primary/5" data-testid="card-partner-contact">
      {" "}
      <CardHeader className="text-center pb-4">
        {" "}
        <div className="flex justify-center mb-4">
          {" "}
          {branding.logoUrl ? (
            <img
              src={branding.logoUrl}
              alt={`${branding.companyName} logo`}
              className="h-16 w-auto object-contain"
              data-testid="img-partner-logo"
            />
          ) : (
            <div className="p-4 rounded-full bg-primary/10">
              {" "}
              <Building2 className="h-8 w-8 text-primary" />{" "}
            </div>
          )}
        </div>{" "}
        <CardTitle className="text-2xl">{branding.companyName}</CardTitle>{" "}
        <CardDescription>Your Trusted Compliance Partner</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="flex flex-wrap justify-center gap-4">
          {" "}
          {branding.contactEmail && (
            <Button variant="outline" asChild data-testid="button-email-partner">
              <a href={`mailto:${branding.contactEmail}`}>
                {" "}
                <Mail className="h-4 w-4 mr-2" /> {branding.contactEmail}
              </a>
            </Button>
          )}
          {branding.customDomain && (
            <Button variant="outline" asChild data-testid="button-visit-partner">
              <a
                href={`https://${branding.customDomain}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {" "}
                <Globe className="h-4 w-4 mr-2" /> Visit Website
              </a>
            </Button>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8 p-8">
      {" "}
      <div className="text-center space-y-4">
        {" "}
        <Skeleton className="h-10 w-96 mx-auto" />{" "}
        <Skeleton className="h-6 w-[600px] mx-auto" />{" "}
      </div>{" "}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {" "}
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i} className="h-[500px]">
            {" "}
            <CardHeader>
              {" "}
              <Skeleton className="h-12 w-12 rounded-lg" /> <Skeleton className="h-6 w-48 mt-4" />{" "}
              <Skeleton className="h-20 w-full mt-2" />{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-full" />{" "}
              <Skeleton className="h-4 w-3/4" />{" "}
            </CardContent>{" "}
          </Card>
        ))}
      </div>{" "}
    </div>
  );
}

export default function ManagedServicesPackages() {
  const [exportDialogPkg, setExportDialogPkg] = useState<ServicePackage | null>(null);

  const {
    data: brandingConfig,
    isLoading,
    isError,
  } = useQuery<PartnerBrandingConfig | null>({
    queryKey: ["/api/reseller/branding"],
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="page-managed-services">
      {" "}
      <section className="relative py-16 px-6 bg-gradient-to-br from-primary/5 via-background to-primary/10">
        {" "}
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />{" "}
        <div className="relative max-w-7xl mx-auto text-center">
          {" "}
          <Badge className="mb-4" variant="secondary" data-testid="badge-hero">
            {" "}
            <Shield className="h-3 w-3 mr-1" /> Managed Services
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="text-hero-title"
          >
            {" "}
            Compliance as a Service
          </h1>{" "}
          <p
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8"
            data-testid="text-hero-subtitle"
          >
            Let our expert team handle the complexities
          </p>{" "}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Clock className="h-4 w-4 text-primary" /> <span>24/7 Expert Support</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <HeadphonesIcon className="h-4 w-4 text-primary" /> <span>Dedicated Team</span>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Calendar className="h-4 w-4 text-primary" /> <span>Flexible Engagement</span>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <section className="py-16 px-6">
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl font-bold tracking-tight mb-4">Service Packages</h2>{" "}
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choose from our suite of managed
            </p>{" "}
          </div>{" "}
          <div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            data-testid="grid-service-packages"
          >
            {" "}
            {servicePackages.map((pkg) => (
              <ServicePackageCard key={pkg.id} pkg={pkg} onRequestExport={setExportDialogPkg} />
            ))}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <Separator className="max-w-7xl mx-auto" />{" "}
      <section className="py-16 px-6">
        {" "}
        <div className="max-w-5xl mx-auto">
          {" "}
          <ExportHistorySection />{" "}
        </div>{" "}
      </section>{" "}
      <Separator className="max-w-7xl mx-auto" />{" "}
      <section className="py-16 px-6">
        {" "}
        <div className="max-w-3xl mx-auto">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <h2 className="text-3xl font-bold tracking-tight mb-4">Ready to Get Started?</h2>{" "}
            <p className="text-muted-foreground">Contact your partner to discuss which</p>{" "}
          </div>{" "}
          <PartnerContactSection branding={brandingConfig || null} />{" "}
          {!brandingConfig && (
            <div className="text-center mt-8">
              {" "}
              <p className="text-sm text-muted-foreground mb-4">
                Don't have a partner yet? Explore our
              </p>{" "}
              <Button variant="outline" asChild data-testid="button-find-partner">
                <a href="/partners/showcase">Find a Partner</a>
              </Button>{" "}
            </div>
          )}
        </div>{" "}
      </section>{" "}
      <section className="py-12 px-6 bg-muted/30">
        {" "}
        <div className="max-w-7xl mx-auto text-center">
          {" "}
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            {" "}
            <Shield className="h-4 w-4" />{" "}
            <span>All managed services are powered by the Halogate compliance platform</span>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {exportDialogPkg && (
        <ExportRequestDialog
          pkg={exportDialogPkg}
          open={!!exportDialogPkg}
          onOpenChange={(open) => !open && setExportDialogPkg(null)}
        />
      )}
    </div>
  );
}
