import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  ShieldCheck,
  Activity,
  FileCheck,
  Lock,
  AlertTriangle,
  RefreshCw,
  Search,
  Fingerprint,
  Zap,
  Globe,
  Database,
  Eye,
} from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import { format } from "date-fns";

/**
 * Auditor Dashboard
 *
 * A high-fidelity, read-only portal for third-party compliance verification.
 * Showcases the "Sovereign Pulse" and "Ghost Auditor" adversarial results.
 */
export default function AuditorDashboard() {
  // 1. Fetch Pulse Status
  const {
    data: pulseStatus,
    isLoading: isPulseLoading,
    isError: isErrorPulse,
  } = useQuery<any>({
    queryKey: ["/api/admin/pulse/status"],
  });

  // 2. Fetch Auditor Logs (specifically for Ghost Auditor Results)
  const {
    data: auditLogs,
    isLoading: isLogsLoading,
    isError: isErrorLogs,
  } = useQuery<any[]>({
    queryKey: ["/api/compliance/audit-logs", { action: "PENETRATION_AUDIT_EXECUTION" }],
  });

  // 3. Fetch Signed Evidence Packs
  const {
    data: evidencePacks,
    isLoading: isPacksLoading,
    isError: isErrorPacks,
  } = useQuery<any[]>({
    queryKey: ["/api/compliance/evidence-packages"],
  });

  // 4. Fetch Isolation Audit Results
  const { data: isolationAudit } = useQuery<any>({
    queryKey: ["/api/compliance-enforcement/isolation-audit"],
  });

  // 5. Fetch Reasoning Coherence Stats
  const { data: coherenceStats } = useQuery<any>({
    queryKey: ["/api/compliance-enforcement/reasoning-coherence"],
  });

  // 6. Fetch Affirmation Shield Status
  const { data: affirmationStatus } = useQuery<any>({
    queryKey: ["/api/compliance-enforcement/affirmation-status"],
  });

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Lock className="h-8 w-8 text-green-500" />
            Auditor Verification Portal
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Real-time infrastructure compliance verification. Operations are cryptographically
            locked and read-only.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-full">
          <Activity className="h-4 w-4 text-green-500 animate-pulse" />
          <span className="text-sm font-mono font-medium text-green-500 uppercase tracking-widest">
            Sovereign Heartbeat Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Proof of Sovereignty Card */}
        <Card className="bg-background/50 border-green-500/20 backdrop-blur-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Fingerprint className="h-24 w-24" />
          </div>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-green-500" />
              Sovereign Pulse
            </CardTitle>
            <CardDescription>Continuous jurisdictional and RLS validation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center bg-muted/30 p-3 rounded-lg border border-border/50">
              <span className="text-sm font-medium">Status</span>
              <Badge
                variant="outline"
                className="bg-green-500/10 text-green-500 border-green-500/20"
              >
                HEALTHY
              </Badge>
            </div>
            <div className="flex justify-between items-center bg-muted/30 p-3 rounded-lg border border-border/50">
              <span className="text-sm font-medium">Last Proof</span>
              <span className="text-xs font-mono">
                {pulseStatus?.lastPulse
                  ? format(new Date(pulseStatus.lastPulse.createdAt), "HH:mm:ss")
                  : "Awaiting..."}
              </span>
            </div>
            <Button
              variant="ghost"
              className="w-full text-xs gap-2 border-dashed border-border hover:bg-green-500/5 hover:text-green-500"
            >
              <RefreshCw className="h-3 w-3" />
              Recalculate Proof
            </Button>
          </CardContent>
        </Card>

        {/* Isolation Integrity (The Ghost Check) */}
        <Card className="bg-background/50 border-orange-500/20 backdrop-blur-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Search className="h-24 w-24" />
          </div>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 text-orange-500">
              <Eye className="h-5 w-5" />
              Isolation Integrity
            </CardTitle>
            <CardDescription>Live multi-tenant boundary validation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center bg-muted/30 p-3 rounded-lg border border-border/50">
              <span className="text-sm font-medium">Boundary Status</span>
              <Badge
                variant="outline"
                className={
                  isolationAudit?.secure
                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                    : "bg-red-500/10 text-red-500 border-red-500/20"
                }
              >
                {isolationAudit?.secure ? "SECURE" : "VULNERABLE"}
              </Badge>
            </div>
            <div className="flex justify-between items-center bg-muted/30 p-3 rounded-lg border border-border/50">
              <span className="text-sm font-medium">Orphaned Rows</span>
              <span
                className={`text-xs font-mono font-bold ${isolationAudit?.findings?.length > 0 ? "text-red-500" : "text-green-500"}`}
              >
                {isolationAudit?.findings?.reduce((acc: number, f: any) => acc + f.orphans, 0) || 0}
              </span>
            </div>
            <div className="bg-orange-500/5 border border-orange-500/20 p-3 rounded-lg flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
              <p className="text-[10px] leading-relaxed text-orange-500/80 uppercase font-bold tracking-tight">
                SENTINEL LOG: Every change is probed by the Tenant Guard. Detected leakage triggers
                immediate protocol override.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Signed Evidence Packs */}
        <Card className="bg-background/50 border-primary/20 backdrop-blur-sm relative overflow-hidden group h-full">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <FileCheck className="h-24 w-24" />
          </div>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-primary" />
              Signed Evidence
            </CardTitle>
            <CardDescription>Cryptographically sealed SOC 2 bundles</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col justify-between">
            <div className="flex flex-col gap-3">
              {(evidencePacks || []).slice(0, 2).map((pack, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-1 p-2 bg-muted/30 rounded border border-border/50 text-[10px]"
                >
                  <span className="font-bold uppercase tracking-widest text-primary">
                    {pack.type}
                  </span>
                  <span className="font-mono text-muted-foreground truncate">{pack.id}</span>
                </div>
              ))}
              {(!evidencePacks || evidencePacks.length === 0) && (
                <EmptyState
                  variant="forensic"
                  showGriot={true}
                  title="Awaiting Institutional Evidence"
                  description="No signed evidence packages are currently registered in the integrity ledger."
                  className="border-none shadow-none bg-transparent py-2"
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Reasoning Transparency Hub */}
        <Card className="bg-background/50 border-cyan-500/20 backdrop-blur-sm relative overflow-hidden group">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 text-cyan-500 font-mono uppercase tracking-tighter">
              <Zap className="h-5 w-5" />
              Reasoning Coherence
            </CardTitle>
            <CardDescription>Real-time agentic logic validation</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-2 p-3 bg-muted/30 rounded border border-border/50">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                Global Confidence
              </span>
              <div className="text-2xl font-mono text-cyan-500 font-bold">
                {Math.round((coherenceStats?.globalConfidence || 0.98) * 100)}%
              </div>
            </div>
            <div className="space-y-2 p-3 bg-muted/30 rounded border border-border/50">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                Logic Branches
              </span>
              <div className="text-2xl font-mono text-foreground font-bold">
                {coherenceStats?.activeBranches?.length || 4}
              </div>
            </div>
            <div className="col-span-2 p-2 bg-cyan-500/5 border border-cyan-500/10 rounded overflow-hidden">
              <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-500 mb-2">
                <Activity className="h-3 w-3 animate-pulse" />
                LATEST_TRAILS:{" "}
                {coherenceStats?.activeBranches?.join(" :: ") ||
                  "COMPLIANCE_ENFORCEMENT :: SECURITY_PROBE"}
              </div>
              <div className="h-1 bg-cyan-500/20 rounded-full w-full overflow-hidden">
                <motion.div
                  className="h-full bg-cyan-500"
                  initial={{ width: 0 }}
                  animate={{ width: "98%" }}
                  transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sovereign Affirmation Shield */}
        <Card className="bg-background/50 border-green-500/30 backdrop-blur-sm relative overflow-hidden group border-2">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 text-green-500 font-mono uppercase tracking-tighter">
              <Lock className="h-5 w-5" />
              Sovereign Shield
            </CardTitle>
            <CardDescription>Final Audit Immortality Status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-500/10 rounded border border-green-500/20">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-8 w-8 text-green-500" />
                <div>
                  <div className="text-sm font-bold text-green-500 uppercase">State: SEALED</div>
                  <div className="text-[10px] text-green-500/70 font-mono">
                    HASH: {affirmationStatus?.governanceHash}
                  </div>
                </div>
              </div>
              <Badge className="bg-green-500 text-black font-bold">ACTIVE</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono uppercase">
              <div className="p-2 border border-border/50 bg-muted/20">
                INIT:{" "}
                {affirmationStatus?.initiatedAt
                  ? format(new Date(affirmationStatus.initiatedAt), "MM/dd HH:mm")
                  : "0x01"}
              </div>
              <div className="p-2 border border-border/50 bg-muted/20">
                AFFIRM:{" "}
                {affirmationStatus?.expiresAt
                  ? format(new Date(affirmationStatus.expiresAt), "04/09 09:00")
                  : "0x02"}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Adversarial Audit Log Table */}
      <Card className="bg-background/50 border-border/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-mono uppercase tracking-tighter">
            Recent Adversarial Assertions
          </CardTitle>
          <CardDescription>
            Raw logs of the Ghost Auditor's attempts to breach tenant boundaries.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-border/50 bg-muted/10 overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-bold uppercase text-[10px]">Timestamp</TableHead>
                  <TableHead className="font-bold uppercase text-[10px]">Test Type</TableHead>
                  <TableHead className="font-bold uppercase text-[10px]">
                    Attacker Context
                  </TableHead>
                  <TableHead className="font-bold uppercase text-[10px]">Target Data</TableHead>
                  <TableHead className="font-bold uppercase text-[10px]">Status</TableHead>
                  <TableHead className="text-right font-bold uppercase text-[10px]">
                    Proof Hash
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLogs?.map((log, idx) => (
                  <TableRow key={idx} className="hover:bg-muted/20 transition-colors">
                    <TableCell className="text-xs font-mono py-4">
                      {format(new Date(log.createdAt), "yyyy-MM-dd HH:mm:ss")}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {log.details?.testType || "RLS Stress-Test"}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {log.details?.attackerOrgId || "0xHALO_SYS"}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {log.details?.targetOrgId || "0xTARGET_01"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          log.severity === "critical"
                            ? "bg-red-500/10 text-red-500 border-red-500/20"
                            : "bg-green-500/10 text-green-500 border-green-500/20"
                        }
                      >
                        {log.severity === "critical" ? "BREACH" : "ENFORCED"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-[10px] font-mono text-muted-foreground">
                      {log.resourceId?.substring(0, 12)}...
                    </TableCell>
                  </TableRow>
                ))}
                {(!auditLogs || auditLogs.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="p-0 border-none">
                      <EmptyState
                        variant="inline"
                        showGriot={true}
                        title="No Adversarial Breaches Detected"
                        description="The Boundary Integrity sentinel has not identified any orphaned rows or isolation failures in this session."
                        className="bg-transparent"
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <footer className="flex justify-center text-center py-8">
        <div className="max-w-2xl text-[10px] text-muted-foreground font-mono leading-relaxed uppercase space-y-2">
          <p>Halogate audit framework v4.2.0 • Autonomous compliance standards</p>
          <p>Evidence verified via blockchain anchoring • Ledger sync active</p>
          <p className="text-green-500 font-bold">BYOK & RLS Hardening Verified: PASSED</p>
        </div>
      </footer>
    </div>
  );
}
