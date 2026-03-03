import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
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
} from "lucide-react";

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
    includeIntegrityManifest: true,
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/audit-package/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          framework: framework === "all" ? undefined : framework,
          ...options,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to export audit package");
      }

      // Get filename from headers
      const contentDisposition = response.headers.get("Content-Disposition");
      const filename =
        contentDisposition?.split("filename=")?.[1]?.replace(/"/g, "") ||
        `audit-package-${Date.now()}.zip`;

      // Download the file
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
        description: `Successfully exported ${filename}`,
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

  const handleExport = () => {
    exportMutation.mutate();
  };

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
      description: "Published and draft policies with version history",
      icon: Shield,
      color: "text-emerald-600",
    },
    {
      id: "includeControls",
      label: "Controls",
      description: "Implemented controls and control gaps by framework",
      icon: Shield,
      color: "text-purple-600",
    },
    {
      id: "includeFindings",
      label: "Audit Findings",
      description: "Findings with remediation plans and current status",
      icon: AlertTriangle,
      color: "text-orange-600",
    },
    {
      id: "includeTraining",
      label: "Training Records",
      description: "Employee training completions and certificates",
      icon: GraduationCap,
      color: "text-cyan-600",
    },
    {
      id: "includeVendors",
      label: "Vendor Management",
      description: "Vendor registry and Data Processing Agreements",
      icon: Users,
      color: "text-indigo-600",
    },
    {
      id: "includeIntegrityManifest",
      label: "Cryptographic Integrity Manifest",
      description: "SHA-256 hashes, Merkle proofs, and blockchain attestation references for evidence verification",
      icon: Fingerprint,
      color: "text-amber-600",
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">One-Click Audit Package Export</h1>
        <p className="text-muted-foreground mt-1">
          Generate a comprehensive audit package with all compliance documentation ready for submission
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Package Configuration
            </CardTitle>
            <CardDescription>
              Select which sections to include in your audit package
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
                Filter content by compliance framework (optional)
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
                      setOptions((prev) => ({
                        ...prev,
                        [section.id]: checked === true,
                      }))
                    }
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <section.icon className={`h-4 w-4 ${section.color}`} />
                      <Label
                        htmlFor={section.id}
                        className="text-sm font-medium cursor-pointer"
                      >
                        {section.label}
                      </Label>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {section.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Export Button */}
            <Button
              className="w-full"
              size="lg"
              onClick={handleExport}
              disabled={exportMutation.isPending}
            >
              {exportMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Package...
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

        {/* Information Panel */}
        <div className="space-y-4">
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
                    All files organized by category with indexed navigation
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Manifest & README</p>
                  <p className="text-xs text-muted-foreground">
                    Complete package metadata and usage instructions
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Audit-Ready Format</p>
                  <p className="text-xs text-muted-foreground">
                    Markdown and JSON formats for easy review and submission
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Compressed Archive</p>
                  <p className="text-xs text-muted-foreground">
                    ZIP format with maximum compression for easy sharing
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Cryptographic Integrity</p>
                  <p className="text-xs text-muted-foreground">
                    SHA-256 hashes and blockchain attestation proofs for tamper-evident evidence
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
              <p className="text-muted-foreground">
                • Submit to external auditors
              </p>
              <p className="text-muted-foreground">
                • Provide to compliance consultants
              </p>
              <p className="text-muted-foreground">
                • Share with regulatory authorities
              </p>
              <p className="text-muted-foreground">
                • Archive for compliance records
              </p>
              <p className="text-muted-foreground">
                • Customer security questionnaires
              </p>
            </CardContent>
          </Card>

          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100">
                    Review Before Sharing
                  </p>
                  <p className="text-xs text-blue-800/80 dark:text-blue-200/80 mt-1">
                    Always review the exported package before sharing with external parties
                    to ensure no sensitive internal information is included.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href={isAdminContext ? "/halogate-admin/chain-evidence" : "/evidence-library"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-evidence-library">
                <div>
                  <p className="font-medium">Evidence Hub</p>
                  <p className="text-sm text-muted-foreground">Centralized evidence repository</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href={isAdminContext ? "/halogate-admin/pre-flight" : "/pre-flight-audit-check"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-pre-flight-audit-check">
                <div>
                  <p className="font-medium">Pre-Flight Audit Check</p>
                  <p className="text-sm text-muted-foreground">Validate audit readiness before export</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href={isAdminContext ? "/halogate-admin" : "/audit-readiness"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-audit-readiness">
                <div>
                  <p className="font-medium">Audit Readiness</p>
                  <p className="text-sm text-muted-foreground">Track overall audit preparation status</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href={isAdminContext ? "/halogate-admin/audit-package" : "/regulator-submissions"}>
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-regulatory-filings">
                <div>
                  <p className="font-medium">Regulatory Filings</p>
                  <p className="text-sm text-muted-foreground">Submit reports to regulators</p>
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
