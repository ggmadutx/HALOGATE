import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Users,
  Activity,
  RefreshCw,
  Target,
  ClipboardList,
  AlertCircle,
  ShieldCheck,
  XCircle,
  ArrowRight,
  Zap,
  TrendingUp,
  DollarSign,
  Handshake,
  Gift,
  Briefcase,
  PlayCircle,
  BrainCircuit,
  Lock,
  Search,
  Layers,
  ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PremiumCard,
  PremiumCardContent,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
} from "@/components/ui/premium/PremiumCard";
import { AiSynthesisPanel, InsightCard } from "@/components/ui/premium/AiSynthesisPanel";
import { GlassyProgress } from "@/components/ui/premium/GlassyProgress";
import {
  AdminOnboardingPrompt,
  AdminArchetypeBanner,
  AdminQuickActions,
  AdminJourneyProgressWidget,
} from "@/components/admin/AdminArchetypeSelector";

interface PreFlightResult {
  overallScore: number;
  totalChecks: number;
  passed: number;
  failed: number;
  warnings: number;
}

interface MandatoryRulesReport {
  overallCompliance: number;
  totalRules: number;
  passed: number;
  failed: number;
  warnings: number;
}

interface QuickActionsSummary {
  pendingPartnerApplications: number;
  pendingCommissions: number;
  pendingDemoRequests: number;
  pendingMdfRequests: number;
}

interface GlobalComplianceStats {
  platformReadiness: number;
  totalMissingControls: number;
  criticalGaps: number;
  riskTrend: "improving" | "stable" | "declining";
}

export default function HalogateAdminDashboard() {
  const { data: preFlightData, isLoading: preFlightLoading } = useQuery<PreFlightResult>({
    queryKey: ["/api/pre-flight-check/history"]
  });

  const { data: mandatoryRulesData, isLoading: rulesLoading } = useQuery<MandatoryRulesReport>({
    queryKey: ["/api/mandatory-rules/check"]
  });

  const { data: globalStats, isLoading: globalLoading } = useQuery<GlobalComplianceStats>({
    queryKey: ["/api/admin/compliance/global-stats"]
  });

  const { data: quickActionsData, isLoading: quickActionsLoading } = useQuery<QuickActionsSummary>({
    queryKey: ["/api/admin/quick-actions/summary"]
  });

  const preFlightScore = preFlightData?.overallScore ?? 0;
  const rulesCompliance = mandatoryRulesData?.overallCompliance ?? 0;
  const platformReadiness = globalStats?.platformReadiness ?? 0;

  const overallPosture = Math.round((preFlightScore + rulesCompliance + platformReadiness) / 3) || 0;

  return (
    <div className="space-y-8 pb-12" data-testid="halogate-admin-dashboard">
      {/* Premium Hero Section */}
      <div className="relative rounded-3xl overflow-hidden p-8 border border-white/10 mesh-gradient animate-premium-in shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary text-[10px] font-bold tracking-widest uppercase mb-2">
              <Shield className="h-3 w-3" /> Systemic Oversight Active
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              Platform Command <span className="text-primary">Center</span>
            </h1>
            <p className="text-white/60 max-w-xl text-lg">
              Macro-posture monitoring and predictive audit readiness for the entire Halogate ecosystem.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Global Readiness</p>
              <p className="text-3xl font-black text-white">{overallPosture}%</p>
            </div>
            <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center justify-center">
              <Target className={cn(
                "h-8 w-8",
                overallPosture >= 80 ? "text-emerald-400" : overallPosture >= 50 ? "text-amber-400" : "text-rose-400"
              )} />
            </div>
          </div>
        </div>
        
        <div className="mt-8 relative z-10">
          <GlassyProgress value={overallPosture} showValue size="lg" className="max-w-md" />
        </div>
      </div>

      <AdminOnboardingPrompt />
      <AdminArchetypeBanner />

      {/* Primary Intelligence Layer */}
      <div className="grid gap-6 lg:grid-cols-3">
        <AiSynthesisPanel 
          className="lg:col-span-2"
          headerAction={
            <Link href="/halogate-admin/compliance-insights">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                Full Strategy <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          }
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-4">
              <p className="text-sm text-white/70 leading-relaxed italic">
                "Based on current systemic gaps, the platform is maintaining a stable compliance trajectory. Critical attention required for cross-tenant data inventory mapping to reach 90% readiness."
              </p>
              <div className="flex gap-2">
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">ISO 27001 Ready</Badge>
                <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">SOC 2 (Type II) Pending</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InsightCard label="Risk Trend" value={globalStats?.riskTrend || "Stable"} icon={TrendingUp} />
              <InsightCard label="Failed Checks" value={globalStats?.criticalGaps || 0} icon={XCircle} trend={{ value: 2, isPositive: false }} />
              <InsightCard label="Active Gaps" value={globalStats?.totalMissingControls || 0} icon={Layers} />
              <InsightCard label="Audit Confidence" value={`${overallPosture}%`} icon={ShieldCheck} />
            </div>
          </div>
        </AiSynthesisPanel>

        <div className="space-y-6">
          <PremiumCard glow>
            <PremiumCardHeader className="pb-2">
              <PremiumCardTitle className="text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" /> Active Oversight Agents
              </PremiumCardTitle>
            </PremiumCardHeader>
            <PremiumCardContent className="space-y-4">
              <AgentStatus label="Compliance Sentinel" status="Monitoring" />
              <AgentStatus label="Data Flow Harvester" status="Aggregating" />
              <AgentStatus label="Risk Predictor" status="Analyzing" />
            </PremiumCardContent>
          </PremiumCard>

          <PremiumCard variant="outline">
            <PremiumCardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Next Audit</p>
                <p className="text-sm font-semibold">September 2026</p>
              </div>
              <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                <ClipboardList className="h-5 w-5 text-white/40" />
              </div>
            </PremiumCardContent>
          </PremiumCard>
        </div>
      </div>

      <AdminJourneyProgressWidget />

      {/* Core Operational Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Pre-Flight Score" 
          value={preFlightScore} 
          subtitle="Internal System Health" 
          icon={Target} 
          isLoading={preFlightLoading}
          href="/halogate-admin/pre-flight"
        />
        <StatCard 
          title="Mandatory Rules" 
          value={rulesCompliance} 
          subtitle="Security Guardrails" 
          icon={ShieldCheck} 
          isLoading={rulesLoading}
          href="/halogate-admin/mandatory-rules"
        />
        <StatCard 
          title="Reseller Pipeline" 
          value={quickActionsData?.pendingPartnerApplications ?? 0} 
          subtitle="Growth Velocity" 
          icon={Handshake} 
          isCount
          isLoading={quickActionsLoading}
          href="/halogate-admin/partner-applications"
        />
        <StatCard 
          title="Critical Escalations" 
          value={globalStats?.criticalGaps ?? 0} 
          subtitle="Systemic Vulnerabilities" 
          icon={AlertTriangle} 
          isCount
          variant="destructive"
          isLoading={globalLoading}
          href="/halogate-admin/compliance-insights"
        />
      </div>

      <AdminQuickActions />

      {/* Secondary Data Sections */}
      <div className="grid gap-6 md:grid-cols-2">
        <PremiumCard>
          <PremiumCardHeader>
            <PremiumCardTitle>Reseller Operations</PremiumCardTitle>
            <PremiumCardDescription>Items requiring immediate certification review</PremiumCardDescription>
          </PremiumCardHeader>
          <PremiumCardContent className="space-y-4">
            <QuickActionRow 
              label="Partner Applications" 
              count={quickActionsData?.pendingPartnerApplications} 
              icon={Users} 
              href="/halogate-admin/partner-applications" 
            />
            <QuickActionRow 
              label="Pending Commissions" 
              count={quickActionsData?.pendingCommissions} 
              icon={DollarSign} 
              href="/halogate-admin/commissions" 
            />
            <QuickActionRow 
              label="Demo Requests" 
              count={quickActionsData?.pendingDemoRequests} 
              icon={PlayCircle} 
              href="/halogate-admin/demo-requests" 
            />
          </PremiumCardContent>
        </PremiumCard>

        <PremiumCard>
          <PremiumCardHeader>
            <PremiumCardTitle>Governance Infrastructure</PremiumCardTitle>
            <PremiumCardDescription>Baseline control documents</PremiumCardDescription>
          </PremiumCardHeader>
          <PremiumCardContent>
            <div className="grid grid-cols-1 gap-2">
              <GovernanceLink label="ISMS Scope & Statement" href="/halogate-admin/soa" />
              <GovernanceLink label="Information Security Policy" href="/halogate-admin/policies" />
              <GovernanceLink label="Risk Management Framework" href="/halogate-admin/risk-register" />
            </div>
          </PremiumCardContent>
        </PremiumCard>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, isCount = false, variant = "default", isLoading, href }: any) {
  return (
    <Link href={href}>
      <PremiumCard className="h-full cursor-pointer hover:scale-[1.02] active:scale-[0.98]">
        <PremiumCardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className={cn(
              "p-2 rounded-xl border bg-white/5",
              variant === "destructive" ? "border-rose-500/30 text-rose-400" : "border-white/10 text-white/40"
            )}>
              <Icon className="h-5 w-5" />
            </div>
            {isLoading ? (
              <Skeleton className="h-4 w-12" />
            ) : (
              <Badge variant="outline" className="border-white/10 bg-white/5 text-[10px]">
                {isCount ? "COUNT" : "READINESS"}
              </Badge>
            )}
          </div>
          <div className="space-y-1">
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <h3 className="text-3xl font-black tracking-tight text-white">
                {isCount ? value : `${Math.round(value)}%`}
              </h3>
            )}
            <p className="text-xs font-bold text-white/50 uppercase tracking-widest leading-none">{title}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{subtitle}</p>
          </div>
        </PremiumCardContent>
      </PremiumCard>
    </Link>
  );
}

function AgentStatus({ label, status }: { label: string; status: string }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
      <span className="text-xs font-medium text-white/80">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{status}</span>
        <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
      </div>
    </div>
  );
}

function QuickActionRow({ label, count, icon: Icon, href }: any) {
  return (
    <Link href={href}>
      <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/5 border border-white/5 group-hover:border-primary/30 group-hover:text-primary transition-all">
            <Icon className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium">{label}</span>
        </div>
        <Badge className={cn(
          "rounded-full",
          count > 0 ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground"
        )}>
          {count}
        </Badge>
      </div>
    </Link>
  );
}

function GovernanceLink({ label, href }: { label: string; href: string }) {
  return (
    <Link href={href}>
      <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-white/10 group">
        <span className="text-sm text-white/70 group-hover:text-white transition-colors">{label}</span>
        <ArrowRight className="h-4 w-4 text-white/20 group-hover:text-primary transition-all" />
      </div>
    </Link>
  );
}

