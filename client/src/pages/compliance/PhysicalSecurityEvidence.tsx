import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CertificationPageHeader, CertificationEmptyState } from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Building2,
  Shield,
  Lock,
  CheckCircle2,
  Server,
  MapPin,
  AlertTriangle,
  Clock,
} from "lucide-react";

interface PhysicalSecuritySummary {
  totalControls: number;
  byProvider: Record<string, number>;
  byResponsibility: {
    provider: number;
    customer: number;
    shared: number;
  };
  verified: number;
  pending: number;
}

interface PhysicalSecurityControl {
  id: string;
  controlRef: string;
  title: string;
  description?: string;
  isoMapping: string;
  provider: string;
  responsibilityModel: string;
  verificationStatus: string;
  lastVerified?: string;
  evidence?: string;
  certificationName?: string;
  validUntil?: string;
  verificationMethod?: string;
}

interface ApiResponse<T> {
  data: T;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4" data-testid="loading-skeleton">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-5 w-10 mb-2" />
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4 py-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function responsibilityBadgeVariant(model: string): "default" | "destructive" | "secondary" | "outline" {
  switch (model.toLowerCase()) {
    case "provider": return "default";
    case "shared": return "secondary";
    case "customer": return "outline";
    default: return "outline";
  }
}

function responsibilityColor(model: string): string {
  switch (model.toLowerCase()) {
    case "provider": return "text-green-600 dark:text-green-400";
    case "shared": return "text-amber-600 dark:text-amber-400";
    case "customer": return "text-blue-600 dark:text-blue-400";
    default: return "text-muted-foreground";
  }
}

function verificationBadgeVariant(status: string): "default" | "destructive" | "secondary" | "outline" {
  switch (status.toLowerCase()) {
    case "verified": return "default";
    case "pending": return "outline";
    case "expired": return "destructive";
    default: return "secondary";
  }
}

function ProviderControlsTab() {
  const { data, isLoading } = useQuery<ApiResponse<PhysicalSecurityControl[]>>({
    queryKey: ["/api/physical-security/controls"],
  });

  const controls = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-4" data-testid="tab-provider-controls">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg" data-testid="text-provider-controls-title">Provider Security Controls</CardTitle>
          <CardDescription>Cloud provider physical security controls mapped to ISO 27001 A.7.x requirements.</CardDescription>
        </CardHeader>
        <CardContent>
          {controls.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-controls">
              No physical security controls mapped yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table data-testid="table-controls">
                <TableHeader>
                  <TableRow>
                    <TableHead>Control Ref</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>ISO Mapping</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Responsibility</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead>Last Verified</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {controls.map((control) => (
                    <TableRow key={control.id} data-testid={`row-control-${control.id}`}>
                      <TableCell className="font-medium font-mono text-sm" data-testid={`text-control-ref-${control.id}`}>
                        {control.controlRef}
                      </TableCell>
                      <TableCell data-testid={`text-control-title-${control.id}`}>
                        {control.title}
                      </TableCell>
                      <TableCell data-testid={`text-control-iso-${control.id}`}>
                        <Badge variant="outline">{control.isoMapping}</Badge>
                      </TableCell>
                      <TableCell data-testid={`text-control-provider-${control.id}`}>
                        {control.provider}
                      </TableCell>
                      <TableCell data-testid={`badge-control-responsibility-${control.id}`}>
                        <Badge
                          variant={responsibilityBadgeVariant(control.responsibilityModel)}
                          className={responsibilityColor(control.responsibilityModel)}
                        >
                          {control.responsibilityModel}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`badge-control-verification-${control.id}`}>
                        <Badge variant={verificationBadgeVariant(control.verificationStatus)}>
                          {control.verificationStatus}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-control-last-verified-${control.id}`}>
                        {control.lastVerified
                          ? new Date(control.lastVerified).toLocaleDateString()
                          : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SharedResponsibilityTab() {
  const { data, isLoading } = useQuery<ApiResponse<PhysicalSecurityControl[]>>({
    queryKey: ["/api/physical-security/controls"],
  });

  const controls = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  const providerControls = controls.filter((c) => c.responsibilityModel.toLowerCase() === "provider");
  const sharedControls = controls.filter((c) => c.responsibilityModel.toLowerCase() === "shared");
  const customerControls = controls.filter((c) => c.responsibilityModel.toLowerCase() === "customer");

  const groups = [
    { label: "Provider-Managed Controls", controls: providerControls, icon: Server, color: "text-green-600 dark:text-green-400" },
    { label: "Shared Responsibility Controls", controls: sharedControls, icon: Shield, color: "text-amber-600 dark:text-amber-400" },
    { label: "Customer-Managed Controls", controls: customerControls, icon: Lock, color: "text-blue-600 dark:text-blue-400" },
  ];

  return (
    <div className="space-y-6" data-testid="tab-shared-responsibility">
      {groups.map((group) => (
        <Card key={group.label} data-testid={`card-responsibility-${group.label.toLowerCase().replace(/\s+/g, "-")}`}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <group.icon className={`h-5 w-5 ${group.color}`} />
              <CardTitle className="text-lg" data-testid={`text-group-title-${group.label.toLowerCase().replace(/\s+/g, "-")}`}>
                {group.label}
              </CardTitle>
            </div>
            <CardDescription>
              {group.controls.length} control{group.controls.length !== 1 ? "s" : ""} in this category
            </CardDescription>
          </CardHeader>
          <CardContent>
            {group.controls.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center" data-testid={`text-no-controls-${group.label.toLowerCase().replace(/\s+/g, "-")}`}>
                No controls in this responsibility category.
              </p>
            ) : (
              <div className="space-y-3">
                {group.controls.map((control) => (
                  <div
                    key={control.id}
                    className="p-3 rounded-md bg-muted/50 space-y-1"
                    data-testid={`card-control-${control.id}`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium" data-testid={`text-sr-control-ref-${control.id}`}>
                          {control.controlRef}
                        </span>
                        <span className="font-medium" data-testid={`text-sr-control-title-${control.id}`}>
                          {control.title}
                        </span>
                      </div>
                      <Badge variant={verificationBadgeVariant(control.verificationStatus)} data-testid={`badge-sr-verification-${control.id}`}>
                        {control.verificationStatus}
                      </Badge>
                    </div>
                    {control.description && (
                      <p className="text-sm text-muted-foreground" data-testid={`text-sr-control-description-${control.id}`}>
                        {control.description}
                      </p>
                    )}
                    {control.evidence && (
                      <p className="text-xs text-muted-foreground" data-testid={`text-sr-control-evidence-${control.id}`}>
                        Evidence: {control.evidence}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AttestationsTab() {
  const { data, isLoading } = useQuery<ApiResponse<PhysicalSecurityControl[]>>({
    queryKey: ["/api/physical-security/controls"],
  });

  const controls = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  const attestations = controls.filter((c) => c.certificationName);

  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  return (
    <div className="space-y-4" data-testid="tab-attestations">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg" data-testid="text-attestations-title">Certification Attestations</CardTitle>
          <CardDescription>Provider certifications and compliance attestation evidence.</CardDescription>
        </CardHeader>
        <CardContent>
          {attestations.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-attestations">
              No certification attestations available.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {attestations.map((attestation) => {
                const validUntil = attestation.validUntil ? new Date(attestation.validUntil) : null;
                const isExpiring = validUntil && validUntil <= thirtyDaysFromNow && validUntil > now;
                const isExpired = validUntil && validUntil <= now;

                return (
                  <Card
                    key={attestation.id}
                    className={isExpired ? "border-destructive" : isExpiring ? "border-amber-500 dark:border-amber-400" : ""}
                    data-testid={`card-attestation-${attestation.id}`}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <Shield className="h-5 w-5 text-primary" />
                          <span className="font-medium" data-testid={`text-attestation-name-${attestation.id}`}>
                            {attestation.certificationName}
                          </span>
                        </div>
                        {isExpired ? (
                          <Badge variant="destructive" data-testid={`badge-attestation-status-${attestation.id}`}>Expired</Badge>
                        ) : isExpiring ? (
                          <Badge variant="secondary" data-testid={`badge-attestation-status-${attestation.id}`}>Expiring Soon</Badge>
                        ) : (
                          <Badge variant="default" data-testid={`badge-attestation-status-${attestation.id}`}>
                            {attestation.verificationStatus}
                          </Badge>
                        )}
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2" data-testid={`text-attestation-provider-${attestation.id}`}>
                          <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-muted-foreground">Provider:</span>
                          <span>{attestation.provider}</span>
                        </div>
                        {validUntil && (
                          <div className="flex items-center gap-2" data-testid={`text-attestation-valid-until-${attestation.id}`}>
                            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-muted-foreground">Valid Until:</span>
                            <span className={isExpired ? "text-destructive font-medium" : isExpiring ? "text-amber-600 dark:text-amber-400 font-medium" : ""}>
                              {validUntil.toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        {attestation.verificationMethod && (
                          <div className="flex items-center gap-2" data-testid={`text-attestation-method-${attestation.id}`}>
                            <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-muted-foreground">Verification:</span>
                            <span>{attestation.verificationMethod}</span>
                          </div>
                        )}
                      </div>
                      {(isExpired || isExpiring) && (
                        <div className="flex items-center gap-2 text-sm mt-2 p-2 rounded-md bg-destructive/10" data-testid={`text-attestation-warning-${attestation.id}`}>
                          <AlertTriangle className="h-4 w-4 text-destructive" />
                          <span className="text-destructive">
                            {isExpired ? "This certification has expired and requires renewal." : "This certification is expiring within 30 days."}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PhysicalSecurityEvidence() {
  const { data: summaryData, isLoading } = useQuery<ApiResponse<PhysicalSecuritySummary>>({
    queryKey: ["/api/physical-security/summary"],
  });

  const summary = summaryData?.data || {
    totalControls: 0,
    byProvider: {},
    byResponsibility: { provider: 0, customer: 0, shared: 0 },
    verified: 0,
    pending: 0,
  };

  const providerManagedPercent = summary.totalControls > 0
    ? Math.round((summary.byResponsibility.provider / summary.totalControls) * 100)
    : 0;

  const certConfig = getCertificationConfig("physical-security-evidence");

  return (
    <div className="space-y-6 p-4 md:p-6" data-testid="page-physical-security-evidence">
      <div data-testid="section-page-header">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Physical Security Evidence</h1>
        <p className="text-sm text-muted-foreground" data-testid="text-page-subtitle">
          ISO 27001 A.7.x | Cloud Provider Security Controls
        </p>
      </div>

      {certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met: i === 0 ? summary.totalControls > 0
              : i === 1 ? Object.keys(summary.byProvider).length > 0
              : i === 2 ? summary.verified > 0
              : i === 3 ? summary.totalControls > 0
              : summary.totalControls > 0,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={summary.totalControls}
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-5 w-10 mb-2" />
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" data-testid="section-summary-cards">
          <Card data-testid="card-total-controls">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-total-controls">{summary.totalControls}</p>
                  <p className="text-xs text-muted-foreground">Total Controls Mapped</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-provider-managed">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <Server className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-provider-managed">{providerManagedPercent}%</p>
                  <p className="text-xs text-muted-foreground">Provider Managed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-certifications-verified">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-certifications-verified">{summary.verified}</p>
                  <p className="text-xs text-muted-foreground">Certifications Verified</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="provider-controls" data-testid="tabs-physical-security">
        <TabsList data-testid="tabs-list">
          <TabsTrigger value="provider-controls" data-testid="tab-trigger-provider-controls">
            <Building2 className="h-4 w-4 mr-2" />
            Provider Controls
          </TabsTrigger>
          <TabsTrigger value="shared-responsibility" data-testid="tab-trigger-shared-responsibility">
            <Shield className="h-4 w-4 mr-2" />
            Shared Responsibility
          </TabsTrigger>
          <TabsTrigger value="attestations" data-testid="tab-trigger-attestations">
            <Lock className="h-4 w-4 mr-2" />
            Attestations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="provider-controls">
          <ProviderControlsTab />
        </TabsContent>
        <TabsContent value="shared-responsibility">
          <SharedResponsibilityTab />
        </TabsContent>
        <TabsContent value="attestations">
          <AttestationsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}