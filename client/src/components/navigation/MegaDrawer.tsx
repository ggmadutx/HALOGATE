import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useRoleAccess } from "@/hooks/useRoleAccess";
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
  Globe,
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { FeatureKey } from "@/hooks/useRoleAccess";

export interface Feature {
  id: string;
  featureKey: FeatureKey;
  title: string;
  path: string;
  icon?: React.ElementType;
  tier?: string;
  roles?: string[];
  frequency?: number;
}

export interface Domain {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
  features: Feature[];
  roles?: string[];
  defaultExpanded?: boolean;
}

const privacyOperationsDomain: Domain = {
  id: "privacy-operations",
  title: "Privacy Operations",
  icon: Shield,
  description: "Unified data governance and rights fulfillment",
  defaultExpanded: true,
  features: [
    {
      id: "dsar",
      title: "DSAR Management",
      path: "/sovereign/rights",
      icon: Shield,
      featureKey: "dsar_management",
    },
    {
      id: "consent-records",
      title: "Consent Records",
      path: "/sovereign/consent?tab=records",
      icon: Shield,
      featureKey: "consent_records",
    },
    {
      id: "cookie-compliance",
      title: "Cookie Compliance",
      path: "/sovereign/consent?tab=platform",
      icon: Shield,
      featureKey: "cookie_compliance",
    },
    {
      id: "preference-center",
      title: "Preference Center",
      path: "/sovereign/consent?tab=preferences",
      icon: Shield,
      featureKey: "preference_center",
    },
    {
      id: "data-inventory",
      title: "Data Inventory",
      path: "/sovereign/inventory",
      icon: LayoutGrid,
      featureKey: "data_inventory",
    },
    {
      id: "privacy-assessments",
      title: "Privacy Assessments",
      path: "/privacy-assessments",
      icon: FileCheck,
      featureKey: "privacy_assessments",
    },
    {
      id: "incident-hub",
      title: "Incident Response & Breach Management",
      path: "/incident-hub",
      icon: Zap,
      featureKey: "incident_response",
    },
    {
      id: "policies",
      title: "Policy Library",
      path: "/policies",
      icon: FileCheck,
      featureKey: "policy_management",
    },
    {
      id: "training",
      title: "Training Portal",
      path: "/training",
      icon: GraduationCap,
      featureKey: "training",
    },
    { id: "ropa", title: "RoPA", path: "/ropa-generator", icon: Shield, featureKey: "ropa" },
    {
      id: "legal-basis",
      title: "Legal Basis",
      path: "/legal-basis-justification",
      icon: Scale,
      featureKey: "legal_basis",
    },
    {
      id: "privacy-design",
      title: "Privacy by Design",
      path: "/sovereign/design",
      icon: Shield,
      featureKey: "privacy_design",
    },
  ],
};

const technicalSecurityDomain: Domain = {
  id: "technical-security",
  title: "Technical & Security",
  icon: Shield,
  description: "Technical controls and security infrastructure",
  features: [
    {
      id: "controls-library",
      title: "Controls Library",
      path: "/audit/risk-controls",
      icon: Shield,
      featureKey: "controls_library",
    },
    {
      id: "security-posture",
      title: "Security Posture",
      path: "/security-posture",
      icon: BarChart3,
      featureKey: "security_posture",
    },
    {
      id: "digital-signatures",
      title: "Digital Signatures",
      path: "/signature-hub",
      icon: Key,
      featureKey: "digital_signatures",
    },
    {
      id: "signature-requests",
      title: "Signature Requests",
      path: "/signature-hub?tab=pending",
      icon: FileCheck,
      featureKey: "signature_requests",
    },
    {
      id: "crypto-shredding",
      title: "Crypto-Shredding",
      path: "/crypto-shredding",
      icon: Key,
      featureKey: "crypto_shredding",
    },
    {
      id: "integration-hub",
      title: "Integration Engine",
      path: "/integration-hub",
      icon: Zap,
      featureKey: "integration_engine",
    },
    {
      id: "evidence-vault",
      title: "Evidence Vault",
      path: "/audit/vault",
      icon: Shield,
      featureKey: "evidence_vault",
    },
    {
      id: "key-management",
      title: "Key Management",
      path: "/halogate-admin/kms",
      icon: Key,
      featureKey: "key_management",
    },
    {
      id: "access-control",
      title: "Access Control",
      path: "/access-control",
      icon: Shield,
      featureKey: "access_control_admin",
    },
  ],
};

const blockchainDomain: Domain = {
  id: "blockchain-assets",
  title: "Blockchain & Digital Assets",
  icon: Key,
  description: "Blockchain compliance and digital asset management",
  features: [
    {
      id: "blockchain-hub",
      title: "Blockchain Verification",
      path: "/evidence-hub?tab=blockchain-verification",
      icon: Key,
      featureKey: "blockchain_features",
    },
    {
      id: "mica-compliance",
      title: "MiCA Compliance",
      path: "/market/mica-dora?tab=incidents",
      icon: Scale,
      featureKey: "mica_compliance",
    },
    {
      id: "dora-resilience",
      title: "DORA Resilience",
      path: "/market/mica-dora?tab=sla",
      icon: Shield,
      featureKey: "dora_resilience",
    },
    {
      id: "travel-rule",
      title: "Travel Rule & VASP",
      path: "/travel-rule",
      icon: Shield,
      featureKey: "travel_rule",
    },
    {
      id: "vasp-network",
      title: "VASP (Network) Connections",
      path: "/travel-rule?tab=connections",
      icon: Globe,
      featureKey: "vasp_network",
    },
    {
      id: "smart-contracts",
      title: "Smart Contract Audits",
      path: "/smart-contract-audit",
      icon: Shield,
      featureKey: "smart_contracts",
    },
    {
      id: "logic-traces",
      title: "Autonomous Oversight",
      path: "/market/mica-dora?tab=oversight",
      icon: Zap,
      featureKey: "logic_traces",
    },
  ],
};

const governanceReportingDomain: Domain = {
  id: "governance-reporting",
  title: "Governance & Audit",
  icon: BarChart3,
  description: "Executive oversight and compliance reporting",
  features: [
    {
      id: "executive-dashboard",
      title: "Executive Dashboard",
      path: "/executive-dashboard",
      icon: BarChart3,
      featureKey: "executive_dashboard",
    },
    {
      id: "health-score",
      title: "Health Score",
      path: "/compliance-scorecard",
      icon: BarChart3,
      featureKey: "reports_analytics",
    },
    {
      id: "audit-center",
      title: "Audit Center",
      path: "/evidence-hub?tab=audit-overview",
      icon: FileCheck,
      featureKey: "audit_center",
    },
    {
      id: "certifications",
      title: "Certifications",
      path: "/certification-hub?tab=certification-tracking",
      icon: FileCheck,
      featureKey: "certifications",
    },
    {
      id: "regulatory-tracker",
      title: "Regulatory Tracker",
      path: "/compliance-calendar",
      icon: Scale,
      featureKey: "compliance_frameworks",
    },
    {
      id: "soc2-readiness",
      title: "SOC 2 Readiness",
      path: "/audit/iso?tab=soc2",
      icon: FileCheck,
      featureKey: "soc2_readiness",
    },
    {
      id: "iso27001-gateway",
      title: "ISO 27001 Gateway",
      path: "/audit/iso?tab=iso27001",
      icon: Shield,
      featureKey: "iso27001_gateway",
    },
    {
      id: "readiness-autopilot",
      title: "Readiness Autopilot",
      path: "/audit/journeys",
      icon: Zap,
      featureKey: "readiness_autopilot",
    },
    {
      id: "roadmap",
      title: "Program Roadmap",
      path: "/roadmap",
      icon: BarChart3,
      featureKey: "reports_analytics",
    },
    {
      id: "gap-analysis",
      title: "Gap Analysis",
      path: "/assessment-hub?tab=gap",
      icon: BarChart3,
      featureKey: "gap_analysis",
    },
  ],
};

const resourcesDomain: Domain = {
  id: "resources",
  title: "Resources",
  icon: GraduationCap,
  description: "Educational content and compliance guidance",
  features: [
    {
      id: "compliance-guides",
      title: "Compliance Guides",
      path: "/guidance",
      icon: GraduationCap,
      featureKey: "compliance_guides",
    },
    {
      id: "policy-templates",
      title: "Policy Templates",
      path: "/guidance",
      icon: FileCheck,
      featureKey: "policy_templates",
    },
    {
      id: "education-modules",
      title: "Education Modules",
      path: "/training",
      icon: GraduationCap,
      featureKey: "education_modules",
    },
    {
      id: "glossary",
      title: "Compliance Glossary",
      path: "/guidance",
      icon: FileCheck,
      featureKey: "compliance_glossary",
    },
  ],
};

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
  const { can, isShadow } = useRoleAccess();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedDomains, setExpandedDomains] = useState<Set<string>>(
    new Set(allDomains.filter((d) => d.defaultExpanded).map((d) => d.id)),
  );

  const recentlyAccessed = useMemo(() => {
    try {
      const recent = localStorage.getItem("recentlyAccessedFeatures");
      return recent ? JSON.parse(recent) : [];
    } catch {
      return [];
    }
  }, []);

  const frequentlyUsed = useMemo(() => {
    try {
      const frequent = localStorage.getItem("frequentlyUsedFeatures");
      return frequent ? JSON.parse(frequent) : [];
    } catch {
      return [];
    }
  }, []);

  /**
   * Filter features using the role access matrix.
   * Shadow roles (halogate_admin, halogate_support) bypass all checks.
   * Features without a featureKey are always shown (legacy/untagged).
   */
  const isFeatureVisible = (feature: Feature): boolean => {
    if (isShadow) return true;
    if (!feature.featureKey) return true;
    return can(feature.featureKey);
  };

  const filteredDomains = useMemo(() => {
    return allDomains
      .map((domain) => ({
        ...domain,
        features: domain.features.filter(isFeatureVisible),
      }))
      .filter((domain) => domain.features.length > 0);
  }, [can, isShadow]);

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
    try {
      const recent = recentlyAccessed.filter((f: any) => f.id !== featureId).slice(0, 4);
      recent.unshift({ id: featureId, path: featurePath, timestamp: Date.now() });
      localStorage.setItem("recentlyAccessedFeatures", JSON.stringify(recent));
    } catch (e) {
      console.error("Failed to track feature access:", e);
    }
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
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="fixed left-0 top-0 h-full w-full max-w-2xl bg-background border-r shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Features</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                ✕
              </Button>
            </div>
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
                      <Button variant="ghost" className="w-full justify-start gap-3">
                        {feature.icon && <feature.icon className="h-4 w-4" />}
                        <span>{feature.title}</span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          {domain.title}
                        </span>
                      </Button>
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
                          <Button variant="ghost" className="w-full justify-start gap-3">
                            <Star className="h-4 w-4 text-yellow-500" />
                            <span>{feature.title}</span>
                          </Button>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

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
                          <Button variant="ghost" className="w-full justify-start gap-3">
                            <Clock className="h-4 w-4" />
                            <span>
                              {filteredDomains
                                .flatMap((d) => d.features)
                                .find((f) => f.id === feature.id)?.title || feature.id}
                            </span>
                          </Button>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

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
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" className="w-full justify-start gap-3">
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                            <Icon className="h-4 w-4" />
                            <span className="font-semibold">{domain.title}</span>
                            <Badge variant="secondary" className="ml-auto">
                              {domain.features.length}
                            </Badge>
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pl-6 mt-1 space-y-1">
                          {domain.features.map((feature) => {
                            const FeatureIcon = feature.icon;
                            return (
                              <Link
                                key={feature.id}
                                href={feature.path}
                                onClick={() => trackFeatureAccess(feature.id, feature.path)}
                              >
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start gap-3"
                                >
                                  {FeatureIcon && <FeatureIcon className="h-4 w-4" />}
                                  <span>{feature.title}</span>
                                </Button>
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

          <div className="p-4 border-t space-y-2">
            <Link href="/features" onClick={onClose}>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2 text-xs"
                data-testid="link-feature-hub"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Browse All Features
              </Button>
            </Link>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Zap className="h-3 w-3" />
              <span>
                Press{" "}
                {typeof navigator !== "undefined" &&
                /Mac|iPod|iPhone|iPad/.test(navigator.userAgent)
                  ? "⌘K"
                  : "Ctrl+K"}{" "}
                for quick access
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
