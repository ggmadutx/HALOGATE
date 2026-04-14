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
import { useRoleAccess } from "@/hooks/use-role-access";
import { FeatureKey } from "@shared/roleAccessMatrix";

// Domain definitions with role-based filtering
export interface Feature {
  id: string;
  featureKey: FeatureKey;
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
  description: "Unified data governance and rights fulfillment",
  defaultExpanded: true,
  roles: ["admin", "dpo", "privacy_manager", "compliance_officer"],
  features: [
    { id: "dsar", featureKey: "dsar_management", title: "DSAR (Rights) Management", path: "/sovereign/rights", icon: Shield },
    { id: "consent-records", featureKey: "consent_records", title: "Consent Records", path: "/sovereign/consent?tab=records", icon: Shield },
    { id: "cookie-compliance", featureKey: "cookie_compliance", title: "Cookie Compliance", path: "/sovereign/consent?tab=platform", icon: Shield },
    { id: "preference-center", featureKey: "preference_center", title: "Preference Center", path: "/sovereign/consent?tab=preferences", icon: Shield },
    { id: "data-inventory", featureKey: "data_inventory", title: "Data Inventory", path: "/sovereign/inventory", icon: LayoutGrid },
    { id: "privacy-assessments", featureKey: "privacy_assessments", title: "Privacy Assessments", path: "/privacy-assessments", icon: FileCheck },
    { id: "incident-hub", featureKey: "incident_management", title: "Privacy Incidents", path: "/incidents", icon: Zap },
    { id: "privacy-design", featureKey: "privacy_design", title: "Privacy by Design", path: "/sovereign/design", icon: Shield },
  ],
};

// Domain 2: Technical & Security
const technicalSecurityDomain: Domain = {
  id: "technical-security",
  title: "Technical & Security",
  icon: Shield,
  description: "Technical controls and infrastructure security",
  roles: ["admin", "security_architect", "it_admin", "infosec_manager"],
  features: [
    { id: "controls-library", featureKey: "controls_library", title: "Controls Library", path: "/audit/risk-controls", icon: Shield },
    { id: "security-posture", featureKey: "security_posture", title: "Security Posture", path: "/security-posture", icon: BarChart3 },
    { id: "digital-signatures", featureKey: "digital_signatures", title: "Digital Signatures", path: "/signature-hub", icon: Key },
    { id: "signature-requests", featureKey: "signature_requests", title: "Signature Requests", path: "/signature-hub?tab=pending", icon: FileCheck },
    { id: "crypto-shredding", featureKey: "crypto_shredding", title: "Crypto-Shredding", path: "/crypto-shredding", icon: Key },
    { id: "integration-hub", featureKey: "integration_engine", title: "Integration Engine", path: "/integration-hub", icon: Zap },
    { id: "evidence-vault", featureKey: "evidence_vault", title: "Evidence Vault", path: "/audit/vault", icon: Shield },
  ],
};

// Domain 3: Blockchain Compliance
const blockchainDomain: Domain = {
  id: "blockchain-assets",
  title: "Blockchain & Digital Assets",
  icon: Key,
  description: "Crypto-native compliance and regulatory oversight",
  roles: ["admin", "blockchain_officer", "crypto_admin", "defi_manager"],
  features: [
    { id: "mica-compliance", featureKey: "mica_compliance", title: "MiCA Compliance", path: "/market/mica-dora?tab=incidents", icon: Scale },
    { id: "dora-resilience", featureKey: "dora_resilience", title: "DORA Resilience", path: "/market/mica-dora?tab=sla", icon: Shield },
    { id: "travel-rule", featureKey: "travel_rule", title: "Travel Rule Gateway", path: "/travel-rule?tab=transfers", icon: Shield },
    { id: "vasp-network", featureKey: "vasp_network", title: "VASP (Network) Connections", path: "/travel-rule?tab=connections", icon: Globe },
    { id: "logic-traces", featureKey: "logic_traces", title: "Autonomous Oversight", path: "/market/mica-dora?tab=oversight", icon: Zap },
    { id: "smart-contracts", featureKey: "smart_contract_audits", title: "Smart Contract Audits", path: "/smart-contract-audit", icon: FileCheck },
  ],
};

// Domain 4: Governance & Audit
const governanceReportingDomain: Domain = {
  id: "governance-reporting",
  title: "Governance & Audit",
  icon: BarChart3,
  description: "Certification readiness and executive reporting",
  roles: ["admin", "ciso", "dpo", "executive", "auditor"],
  features: [
    { id: "soc2-readiness", featureKey: "soc2_readiness", title: "SOC 2 Readiness", path: "/audit/iso?tab=soc2", icon: FileCheck },
    { id: "iso27001-gateway", featureKey: "iso27001_gateway", title: "ISO 27001 Gateway", path: "/audit/iso?tab=iso27001", icon: Shield },
    { id: "hipaa-compliance", featureKey: "hipaa_compliance", title: "HIPAA Compliance", path: "/audit/iso?tab=hipaa", icon: Shield },
    { id: "readiness-autopilot", featureKey: "readiness_autopilot", title: "Readiness Autopilot", path: "/audit/journeys", icon: Zap },
    { id: "audit-manager", featureKey: "audit_manager", title: "Audit Manager", path: "/audit/manager", icon: FileCheck },
    { id: "regulatory-intel", featureKey: "regulatory_intel", title: "Regulatory Intelligence", path: "/ops/intel", icon: Scale },
    { id: "reports", featureKey: "reports_analytics", title: "Reports & Analytics", path: "/reports", icon: BarChart3 },
  ],
};

// Domain 5: Resources
const resourcesDomain: Domain = {
  id: "resources",
  title: "Resources",
  icon: GraduationCap,
  description: "Educational content and compliance guidance",
  roles: ["admin", "auditor", "compliance_officer", "dpo", "privacy_manager", "security_architect"],
  features: [
    { id: "compliance-guides", featureKey: "compliance_guides", title: "Compliance Guides", path: "/guidance", icon: GraduationCap },
    { id: "policy-templates", featureKey: "policy_templates", title: "Policy Templates", path: "/guidance", icon: FileCheck },
    { id: "education-modules", featureKey: "education_modules", title: "Education Modules", path: "/training", icon: GraduationCap },
    { id: "glossary", featureKey: "compliance_glossary", title: "Compliance Glossary", path: "/guidance", icon: FileCheck },
  ],
};

// All domains
const allDomains: Domain[] = [
  privacyOperationsDomain,
  technicalSecurityDomain,
  blockchainDomain,
  governanceReportingDomain,
  resourcesDomain,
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

  const { can } = useRoleAccess();

  // Filter domains and features by user role using the central matrix
  const filteredDomains = useMemo(() => {
    return allDomains
      .map(domain => ({
        ...domain,
        features: domain.features.filter(feature => can(feature.featureKey))
      }))
      .filter(domain => domain.features.length > 0);
  }, [can]);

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
