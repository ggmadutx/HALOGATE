import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { fetchWithCsrf } from "@/lib/queryClient";
import {
  Package,
  FileText,
  Shield,
  GraduationCap,
  Users,
  AlertTriangle,
  Download,
  CheckCircle,
  Loader2,
  ArrowRight,
  Fingerprint,
  Eye,
  FileSpreadsheet,
  ShieldAlert
} from "lucide-react";

interface PreviewSection {
  name: string;
  count: number;
  fileFormats: string[];
}

interface PackagePreview {
  orgId: string;
  framework: string;
  sections: PreviewSection[];
  estimatedFileCount: number;
}

export default function AuditPackageExport() {
  const [location] = useLocation();
  const isAdminContext = location.startsWith("/halogate-admin");
  const { toast } = useToast();
  const [framework, setFramework] = useState<string>("all");
  const [options, setOptions] = useState({
    includeEvidence: true,
    includePolicies: true,
    includeControls: true,
    includeFindings: true,
    includeTraining: true,
    includeVendors: true,
    includeGovernance: true,
    includeRisks: true,
  });

  // Live preview: fetch counts whenever framework changes
  const { data: preview, isLoading: previewLoading, isError: isPreviewError } = useQuery<PackagePreview>({
    queryKey: ["/api/audit-package/preview", framework],
    queryFn: async () => {
      const params = framework !== "all" ? `?framework=${encodeURIComponent(framework)}` : "";
      const res = await fetch(`/api/audit-package/preview${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load preview");
      return res.json();
    },
    staleTime: 30_000,
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await fetchWithCsrf("/api/audit-package/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          framework: framework === "all" ? undefined : framework,
          ...options,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to export audit package");
      }

      const contentDisposition = response.headers.get("Content-Disposition");
      const filename =
        contentDisposition?.split("filename=")?.[1]?.replace(/"/g, "") ||
        `audit-package-${Date.now()}.zip`;

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return { filename };
    },
    onSuccess: ({ filename }) => {
      toast({
        title: "Audit Package Exported",
        description: `Downloaded: ${filename}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Failed to export audit package",
        variant: "destructive",
      });
    },
  });

  const sections = [
    {
      id: "includeEvidence",
      label: "Evidence Library",
      description: "All evidence items with metadata and expiration tracking",
      icon: FileText,
      color: "text-blue-600",
    },
    {
      id: "includePolicies",
      label: "Policies",
      description: "Published policies with version history — one PDF per policy",
      icon: Shield,
      color: "text-emerald-600",
    },
    {
      id: "includeControls",
      label: "Controls",
      description: "Control register and control-to-evidence traceability matrix",
      icon: Shield,
      color: "text-purple-600",
    },
    {
      id: "includeFindings",
      label: "Audit Findings",
      description: "Findings with remediation plans and current closure status",
      icon: AlertTriangle,
      color: "text-orange-600",
    },
    {
      id: "includeTraining",
      label: "Training Records",
      description: "Security awareness training completions and certificates",
      icon: GraduationCap,
      color: "text-cyan-600",
    },
    {
      id: "includeVendors",
      label: "Vendor Management",
      description: "Vendor registry with risk ratings and Data Processing Agreements",
      icon: Users,
      color: "text-indigo-600",
    },
    {
      id: "includeGovernance",
      label: "Governance Sign-offs",
      description: "Management approval records and signed governance certificates",
      icon: Fingerprint,
      color: "text-violet-600",
    },
    {
      id: "includeRisks",
      label: "Risk Register",
      description: "Risk inventory with treatment status, inherent and residual scores",
      icon: ShieldAlert,
      color: "text-rose-600",
    },
  ];

  const frameworks = [
    { value: "all", label: "All Frameworks" },
    { value: "SOC2", label: "SOC 2" },
    { value: "GDPR", label: "GDPR" },
    { value: "ISO27001", label: "ISO 27001" },
    { value: "HIPAA", label: "HIPAA" },
    { value: "PCI-DSS", label: "PCI-DSS" },
    { value: "MiCA", label: "MiCA" },
  ];

  const formatBadge = (fmt: string) =>
    fmt === "PDF" ? (
      <Badge key={fmt} variant="outline" className="text-xs px-1.5 py-0 text-red-600 border-red-200">
        PDF
      </Badge>
    ) : (
      <Badge key={fmt} variant="outline" className="text-xs px-1.5 py-0 text-green-700 border-green-200">
        XLSX
      </Badge>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">One-Click Audit Package Export</h1>
        <p className="text-muted-foreground mt-1">
          Generate a complete, auditor-grade evidence package with all compliance documentation.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left: Configuration */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Package Configuration
            </CardTitle>
            <CardDescription>
              Select which sections to include in your audit package.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Framework Selection */}
            <div className="space-y-2">
              <Label>Target Framework</Label>
              <Select value={framework} onValueChange={setFramework}>
                <SelectTrigger>
                  <SelectValue placeholder="Select framework" />
                </SelectTrigger>
                <SelectContent>
                  {frameworks.map((fw) => (
                    <SelectItem key={fw.value} value={fw.value}>
                      {fw.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Filter content to a specific compliance framework (optional).
              </p>
            </div>

            {/* Sections Selection */}
            <div className="space-y-4">
              <Label>Included Sections</Label>
              {sections.map((section) => (
                <div
                  key={section.id}
                  className="flex items-start space-x-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <Checkbox
                    id={section.id}
                    checked={options[section.id as keyof typeof options]}
                    onCheckedChange={(checked) =>
                      setOptions((prev) => ({ ...prev, [section.id]: checked === true }))
                    }
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <section.icon className={`h-4 w-4 ${section.color}`} />
                      <Label htmlFor={section.id} className="text-sm font-medium cursor-pointer">
                        {section.label}
                      </Label>
                    </div>
                    <p className="text-xs text-muted-foreground">{section.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Export Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={() => exportMutation.mutate()}
              disabled={exportMutation.isPending}
            >
              {exportMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Package…
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Export Audit Package
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Right: Preview + Info */}
        <div className="space-y-4">
          {/* Live Preview */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Package Preview
              </CardTitle>
              <CardDescription className="text-xs">
                Live count of what will be included
              </CardDescription>
            </CardHeader>
            <CardContent>
              {previewLoading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Loading…
                </div>
              ) : preview && preview.sections.length > 0 ? (
                <div className="space-y-2">
                  {preview.sections.map((s) => (
                    <div key={s.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1.5">
                        <FileSpreadsheet className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{s.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium tabular-nums">{s.count}</span>
                        <div className="flex gap-0.5">
                          {s.fileFormats.map(formatBadge)}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 mt-2 border-t flex justify-between text-xs text-muted-foreground">
                    <span>Estimated files</span>
                    <span className="font-medium">{preview.estimatedFileCount}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground py-2">
                  No data found for the selected framework. Upload evidence or complete operational
                  tasks to populate the package automatically.
                </p>
              )}
            </CardContent>
          </Card>

          {/* What's Included */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">What's Included?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Organized Structure</p>
                  <p className="text-xs text-muted-foreground">
                    All files organized by category (00_INDEX through 07_Governance)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Manifest & README</p>
                  <p className="text-xs text-muted-foreground">
                    Complete package metadata, file index, and auditor usage guide
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Auditor-Grade Format</p>
                  <p className="text-xs text-muted-foreground">
                    Formatted XLSX spreadsheets and individual PDFs per policy and evidence item
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Control-Evidence Matrix</p>
                  <p className="text-xs text-muted-foreground">
                    Traceability map linking every evidence item to the controls it satisfies
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Cryptographic Integrity</p>
                  <p className="text-xs text-muted-foreground">
                    SHA-256 hashes and blockchain attestation references in the manifest
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Use Cases</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-muted-foreground">• Submit to external auditors (Big 4 / boutique)</p>
              <p className="text-muted-foreground">• Provide to compliance consultants</p>
              <p className="text-muted-foreground">• Share with regulatory authorities</p>
              <p className="text-muted-foreground">• Archive for ongoing compliance records</p>
              <p className="text-muted-foreground">• Respond to customer security questionnaires</p>
            </CardContent>
          </Card>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-amber-900 dark:text-amber-100">
                    Review Before Sharing
                  </p>
                  <p className="text-xs text-amber-800/80 dark:text-amber-200/80 mt-1">
                    Always review the exported package before sharing with external parties to
                    ensure no sensitive internal information is included.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Related Tools */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Navigate to related audit preparation tools</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href={isAdminContext ? "/halogate-admin/chain-evidence" : "/evidence-library"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer">
                <div>
                  <p className="font-medium">Evidence Hub</p>
                  <p className="text-sm text-muted-foreground">Browse and manage all collected compliance evidence before packaging</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href={isAdminContext ? "/halogate-admin/pre-flight" : "/pre-flight-audit-check"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer">
                <div>
                  <p className="font-medium">Pre-Flight Audit Check</p>
                  <p className="text-sm text-muted-foreground">Run a readiness scan to catch gaps before exporting your audit package</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href={isAdminContext ? "/halogate-admin" : "/audit-readiness"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer">
                <div>
                  <p className="font-medium">Audit Readiness</p>
                  <p className="text-sm text-muted-foreground">See your overall preparation status and framework compliance scores</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href={isAdminContext ? "/halogate-admin/audit-package" : "/regulator-submissions"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer">
                <div>
                  <p className="font-medium">Regulatory Filings</p>
                  <p className="text-sm text-muted-foreground">Submit compliance reports and filings directly to regulatory bodies</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
