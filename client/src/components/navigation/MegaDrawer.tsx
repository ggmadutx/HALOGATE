import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search,
  Star,
  Clock,
  ChevronDown,
  ChevronRight,
  Zap,
  Shield,
  Key,
  Scale,
  FileCheck,
  GraduationCap,
  BarChart3,
  Settings,
  Target,
  LayoutGrid,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

// Domain definitions with role-based filtering
export interface Feature {
  id: string;
  title: string;
  path: string;
  icon?: React.ElementType;
  tier?: string;
  roles?: string[];
  frequency?: number; // Usage frequency for "Frequently Used"
}

export interface Domain {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
  features: Feature[];
  roles?: string[]; // Roles that should see this domain
  defaultExpanded?: boolean;
}

// Domain 1: Privacy Operations
const privacyOperationsDomain: Domain = {
  id: "privacy-operations",
  title: "Privacy Operations",
  icon: Shield,
  description: "Core privacy compliance features",
  defaultExpanded: true,
  roles: ["admin", "dpo", "privacy_manager", "privacy_analyst", "compliance_officer"],
  features: [
    { id: "dsar", title: "DSAR Management", path: "/dsar", icon: Shield },
    { id: "consent-hub", title: "Consent Management", path: "/consent-hub", icon: Shield },
    { id: "data-inventory", title: "Data Inventory", path: "/data-inventory", icon: Shield },
    { id: "privacy-assessments", title: "Privacy Assessments", path: "/pia", icon: Shield },
    { id: "incident-hub", title: "Incident Response & Breach Management", path: "/incident-hub", icon: Shield },
    { id: "policies", title: "Policy Library", path: "/policies", icon: FileCheck },
    { id: "training", title: "Training Portal", path: "/training", icon: GraduationCap },
    { id: "geo-consent", title: "Geo-Consent Rules", path: "/consent-hub?tab=geo", icon: Shield },
    { id: "data-discovery", title: "Data Discovery", path: "/data-discovery", icon: Shield },
    { id: "ropa", title: "RoPA", path: "/ropa-generator", icon: Shield },
    { id: "legal-basis", title: "Legal Basis", path: "/legal-basis-justification", icon: Scale },
  ],
};

// Domain 2: Technical & Security
const technicalSecurityDomain: Domain = {
  id: "technical-security",
  title: "Technical & Security",
  icon: Shield,
  description: "Technical controls and security infrastructure",
  roles: ["admin", "security_architect", "it_admin", "infosec_manager"],
  features: [
    { id: "controls-library", title: "Controls Library", path: "/enterprise-controls", icon: Shield },
    { id: "security-posture", title: "Security Posture", path: "/security-posture", icon: Shield },
    { id: "data-discovery-tech", title: "Data Discovery", path: "/data-discovery", icon: Shield },
    { id: "crypto-shredding", title: "Crypto-Shredding", path: "/crypto-shredding", icon: Key },
    { id: "integration-hub", title: "Integrations", path: "/integration-hub", icon: Zap },
    { id: "workflow-builder", title: "Workflow Builder", path: "/automation-hub?tab=workflows", icon: Zap },
    { id: "vendor-risk", title: "Vendor Management", path: "/vendor-management", icon: Shield },
    { id: "evidence-library", title: "Evidence Library", path: "/evidence-hub?tab=evidence-library", icon: FileCheck },
    { id: "encryption", title: "Encryption", path: "/security-posture", icon: Key },
    { id: "key-management", title: "Key Management", path: "/halogate-admin/kms", icon: Key },
    { id: "access-control", title: "Access Control", path: "/access-control", icon: Shield },
    { id: "webhooks", title: "Webhooks", path: "/webhooks", icon: Zap },
    { id: "api-keys", title: "API Keys", path: "/api-keys", icon: Key },
  ],
};

// Domain 3: Blockchain & Digital Assets
const blockchainDomain: Domain = {
  id: "blockchain-assets",
  title: "Blockchain & Digital Assets",
  icon: Key,
  description: "Blockchain compliance and digital asset management",
  roles: ["admin", "blockchain_officer", "crypto_admin", "defi_manager"],
  features: [
    { id: "blockchain-hub", title: "Blockchain Verification", path: "/evidence-hub?tab=blockchain-verification", icon: Key },
    { id: "mica-compliance", title: "MiCA Compliance", path: "/mica-dora-hub", icon: Scale },
    { id: "travel-rule", title: "Travel Rule & VASP", path: "/travel-rule", icon: Shield },
    { id: "smart-contracts", title: "Smart Contract Audits", path: "/smart-contract-audit", icon: Shield },
  ],
};

// Domain 4: Governance & Reporting
const governanceReportingDomain: Domain = {
  id: "governance-reporting",
  title: "Governance & Reporting",
  icon: BarChart3,
  description: "Executive oversight and compliance reporting",
  roles: ["admin", "ciso", "dpo", "executive", "auditor"],
  features: [
    { id: "executive-dashboard", title: "Executive Dashboard", path: "/executive-dashboard", icon: BarChart3 },
    { id: "health-score", title: "Health Score", path: "/compliance-scorecard", icon: BarChart3 },
    { id: "audit-center", title: "Audit Center", path: "/evidence-hub?tab=audit-overview", icon: FileCheck },
    { id: "certifications", title: "Certifications", path: "/certification-hub?tab=certification-tracking", icon: FileCheck },
    { id: "regulatory-tracker", title: "Regulatory Tracker", path: "/compliance-calendar", icon: Scale },
    { id: "reports", title: "Reports & Analytics", path: "/reports", icon: BarChart3 },
    { id: "roadmap", title: "Program Roadmap", path: "/roadmap", icon: BarChart3 },
    { id: "gap-analysis", title: "Gap Analysis", path: "/assessment-hub?tab=gap", icon: BarChart3 },
    { id: "audit-preparation", title: "Audit Preparation", path: "/evidence-hub?tab=preparation", icon: FileCheck },
    { id: "compliance-evidence", title: "Compliance Evidence", path: "/evidence-hub?tab=evidence-portal", icon: FileCheck },
  ],
};

// Domain 5: Audit & Certification
const auditCertificationDomain: Domain = {
  id: "audit-certification",
  title: "Audit & Certification",
  icon: FileCheck,
  description: "ISO 27001/27701 certification and audit management",
  roles: ["admin", "dpo", "compliance_officer", "auditor", "ciso", "privacy_manager", "security_architect"],
  features: [
    { id: "audit-hub", title: "Evidence & Audit", path: "/evidence-hub", icon: FileCheck },
    { id: "certification-hub", title: "Certification Hub", path: "/certification-hub", icon: FileCheck },
    { id: "evidence-hub", title: "Evidence Hub", path: "/evidence-hub", icon: Shield },
    { id: "iso-27701-gap-analysis", title: "ISO 27701 Privacy Gap Analysis", path: "/iso-27701-gap-analysis", icon: Shield },
    { id: "audit-report-builder", title: "Audit Report Builder", path: "/audit-report-builder", icon: FileCheck },
  ],
};

// All domains
const allDomains: Domain[] = [
  privacyOperationsDomain,
  technicalSecurityDomain,
  blockchainDomain,
  governanceReportingDomain,
  auditCertificationDomain,
];

interface MegaDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MegaDrawer({ open, onClose }: MegaDrawerProps) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedDomains, setExpandedDomains] = useState<Set<string>>(
    new Set(allDomains.filter((d) => d.defaultExpanded).map((d) => d.id))
  );

  // Get recently accessed features from localStorage
  const recentlyAccessed = useMemo(() => {
    try {
      const recent = localStorage.getItem("recentlyAccessedFeatures");
      return recent ? JSON.parse(recent) : [];
    } catch {
      return [];
    }
  }, []);

  // Get frequently used features (AI-powered based on usage)
  const frequentlyUsed = useMemo(() => {
    try {
      const frequent = localStorage.getItem("frequentlyUsedFeatures");
      return frequent ? JSON.parse(frequent) : [];
    } catch {
      return [];
    }
  }, []);

  // Filter domains by user role
  const filteredDomains = useMemo(() => {
    return allDomains.filter((domain) => {
      if (!domain.roles) return true; // Show if no role restriction
      if (!user?.role) return false;
      return domain.roles.includes(user.role);
    });
  }, [user]);

  // Search functionality
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase();
    const results: Array<{ domain: Domain; feature: Feature }> = [];

    filteredDomains.forEach((domain) => {
      domain.features.forEach((feature) => {
        if (
          feature.title.toLowerCase().includes(query) ||
          domain.title.toLowerCase().includes(query)
        ) {
          results.push({ domain, feature });
        }
      });
    });

    return results;
  }, [searchQuery, filteredDomains]);

  const toggleDomain = (domainId: string) => {
    const newExpanded = new Set(expandedDomains);
    if (newExpanded.has(domainId)) {
      newExpanded.delete(domainId);
    } else {
      newExpanded.add(domainId);
    }
    setExpandedDomains(newExpanded);
  };

  const trackFeatureAccess = (featureId: string, featurePath: string) => {
    // Track for "Recently Accessed"
    try {
      const recent = recentlyAccessed.filter((f: any) => f.id !== featureId).slice(0, 4);
      recent.unshift({ id: featureId, path: featurePath, timestamp: Date.now() });
      localStorage.setItem("recentlyAccessedFeatures", JSON.stringify(recent));
    } catch (e) {
      console.error("Failed to track feature access:", e);
    }

    // Track for "Frequently Used" (count-based)
    try {
      const usage = JSON.parse(localStorage.getItem("featureUsageCount") || "{}");
      usage[featureId] = (usage[featureId] || 0) + 1;
      localStorage.setItem("featureUsageCount", JSON.stringify(usage));
    } catch (e) {
      console.error("Failed to track feature usage:", e);
    }

    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fixed left-0 top-0 h-full w-full max-w-2xl bg-background border-r shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Features</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                ✕
              </Button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <ScrollArea className="flex-1 p-6">
            {/* Search Results */}
            {searchQuery && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">
                  Search Results ({searchResults.length})
                </h3>
                <div className="space-y-1">
                  {searchResults.map(({ domain, feature }) => (
                    <Link
                      key={feature.id}
                      href={feature.path}
                      onClick={() => trackFeatureAccess(feature.id, feature.path)}
                    >
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3"
                      >
                        {feature.icon && <feature.icon className="h-4 w-4" />}
                        <span>{feature.title}</span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          {domain.title}
                        </span></Button>
                    </Link>
                  ))}
                  {searchResults.length === 0 && (
                    <p className="text-sm text-muted-foreground py-4">
                      No results found for "{searchQuery}"
                    </p>
                  )}
                </div>
              </div>
            )}

            {!searchQuery && (
              <>
                {/* Frequently Used */}
                {frequentlyUsed.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <h3 className="text-sm font-semibold">Frequently Used</h3>
                    </div>
                    <div className="space-y-1">
                      {frequentlyUsed.slice(0, 5).map((feature: any) => (
                        <Link
                          key={feature.id}
                          href={feature.path}
                          onClick={() => trackFeatureAccess(feature.id, feature.path)}
                        >
                          <Button
                            variant="ghost"
                            className="w-full justify-start gap-3"
                          >
                            <Star className="h-4 w-4 text-yellow-500" />
                            <span>{feature.title}</span></Button>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recently Accessed */}
                {recentlyAccessed.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="h-4 w-4" />
                      <h3 className="text-sm font-semibold">Recently Accessed</h3>
                    </div>
                    <div className="space-y-1">
                      {recentlyAccessed.slice(0, 5).map((feature: any) => (
                        <Link
                          key={feature.id}
                          href={feature.path}
                          onClick={() => trackFeatureAccess(feature.id, feature.path)}
                        >
                          <Button
                            variant="ghost"
                            className="w-full justify-start gap-3"
                          >
                            <Clock className="h-4 w-4" />
                            <span>
                              {
                                filteredDomains
                                  .flatMap((d) => d.features)
                                  .find((f) => f.id === feature.id)?.title ||
                                feature.id
                              }
                            </span></Button>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Domains */}
                <div className="space-y-2">
                  {filteredDomains.map((domain) => {
                    const Icon = domain.icon;
                    const isExpanded = expandedDomains.has(domain.id);

                    return (
                      <Collapsible
                        key={domain.id}
                        open={isExpanded}
                        onOpenChange={() => toggleDomain(domain.id)}
                      >
                        <CollapsibleTrigger asChild><Button
                            variant="ghost"
                            className="w-full justify-start gap-3"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                            <Icon className="h-4 w-4" />
                            <span className="font-semibold">{domain.title}</span>
                            <Badge variant="secondary" className="ml-auto">
                              {domain.features.length}
                            </Badge></Button></CollapsibleTrigger>
                        <CollapsibleContent className="pl-6 mt-1 space-y-1">
                          {domain.features.map((feature) => {
                            const FeatureIcon = feature.icon;
                            return (
                              <Link
                                key={feature.id}
                                href={feature.path}
                                onClick={() =>
                                  trackFeatureAccess(feature.id, feature.path)
                                }
                              >
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start gap-3"
                                >
                                  {FeatureIcon && <FeatureIcon className="h-4 w-4" />}
                                  <span>{feature.title}</span></Button>
                              </Link>
                            );
                          })}
                        </CollapsibleContent>
                      </Collapsible>
                    );
                  })}
                </div>
              </>
            )}
          </ScrollArea>

          {/* Footer */}
          <div className="p-4 border-t space-y-2">
            <Link href="/features" onClick={onClose}>
              <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs" data-testid="link-feature-hub">
                <LayoutGrid className="h-3.5 w-3.5" />
                Browse All Features
              </Button>
            </Link>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Zap className="h-3 w-3" />
              <span>Press {typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl+K'} for quick access</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
