import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Globe,
  FileText,
  Zap,
  ChevronRight,
  TrendingUp,
  Activity,
  ArrowRight,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

/**
 * Resilience Radar - High Fidelity Visualization
 *
 * Visualization Rings:
 * 1. Global Intelligence (Signals from RIP)
 * 2. Governance Alignment (Policies in Compliance IDE)
 * 3. Integrity Proofs (Evidence Loom Snapshots)
 */

export function ResilienceRadar() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Fetch integrated mesh data
  const { data: mesh = { signals: [], policies: [], readiness: 0 } } = useQuery({
    queryKey: ["/api/governance/resilience-mesh"],
    enabled: true,
  });

  const rings = [
    {
      id: "intelligence",
      label: "Global Intelligence",
      icon: Globe,
      color: "text-blue-500",
      size: 300,
    },
    {
      id: "governance",
      label: "Governance Alignment",
      icon: FileText,
      color: "text-amber-500",
      size: 210,
    },
    {
      id: "integrity",
      label: "Integrity Proofs",
      icon: ShieldCheck,
      color: "text-emerald-500",
      size: 120,
    },
  ];

  return (
    <Card
      className="relative overflow-hidden border-2 border-primary/20 bg-background/50 backdrop-blur-xl shadow-2xl"
      data-testid="resilience-radar"
    >
      <div className="absolute top-0 right-0 p-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
          <Activity className="h-4 w-4 text-primary animate-pulse" />
          <span className="text-xs font-bold text-primary">Live Mesh: High Precision</span>
        </div>
      </div>

      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/20">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          Resilience Radar
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Predictive mapping of regulatory shifts to organizational proof-of-compliance.
        </p>
      </CardHeader>

      <CardContent className="flex flex-col lg:flex-row items-center gap-8 py-8">
        {/* Radar Visualization Area */}
        <div className="relative flex items-center justify-center w-[360px] h-[360px] shrink-0">
          {/* Concentric Rings */}
          {rings.map((ring, idx) => (
            <motion.div
              key={ring.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="absolute rounded-full border border-dashed border-primary/20 flex items-center justify-center"
              style={{ width: ring.size, height: ring.size }}
            >
              <div className="absolute -top-3 px-2 bg-background text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                {ring.label}
              </div>
            </motion.div>
          ))}

          {/* Glowing Core */}
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute h-16 w-16 rounded-full bg-primary/20 blur-xl"
          />
          <div className="absolute h-8 w-8 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40 border-2 border-background z-10">
            <ShieldCheck className="h-4 w-4 text-primary-foreground" />
          </div>

          {/* Data Points (Simulated/Mapped Nodes) */}
          <DataNode angle={45} distance={140} label="GDPR DPA V2" type="policy" status="aligned" />
          <DataNode angle={120} distance={140} label="MiCA Art. 91" type="policy" status="drift" />
          <DataNode angle={-30} distance={140} label="SOC 2 CC1.1" type="policy" status="aligned" />

          <DataNode
            angle={60}
            distance={105}
            label="Signed Attestation"
            type="evidence"
            status="aligned"
          />
          <DataNode
            angle={200}
            distance={105}
            label="KMS Key Policy"
            type="evidence"
            status="aligned"
          />

          <DataNode
            angle={10}
            distance={180}
            label="EU Regulation 2024/.."
            type="signal"
            status="alert"
          />
          <DataNode
            angle={160}
            distance={180}
            label="FCA Guidance Shift"
            type="signal"
            status="warning"
          />
          <DataNode
            angle={310}
            distance={180}
            label="SEC Cyber Update"
            type="signal"
            status="alert"
          />
        </div>

        {/* Narrative & Action Area */}
        <div className="flex-1 space-y-6 w-full">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-muted/30 border border-primary/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Compliance Drift</span>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-bold tracking-tight">
                2.4%{" "}
                <span className="text-xs font-normal text-muted-foreground ml-1">v. yesterday</span>
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-muted/30 border border-primary/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Integrity Score</span>
                <ShieldCheck className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-bold tracking-tight">{mesh.readiness || 98.4}%</p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">
              Critical Resilience Signals
            </h4>
            <div className="space-y-2">
              <SignalItem
                title="MiCA Article 91 Governance Shift"
                impact="High"
                desc="New requirements for executive liability disclosures."
                action="Review & Draft"
                link="/compliance/policies/ide"
              />
              <SignalItem
                title="Infrastructure Drift Detected"
                impact="Medium"
                desc="RLS validation latency detected in EU-West corridor."
                action="Investigate"
              />
            </div>
          </div>

          <Link href="/governance/command-center">
            <Button
              className="w-full gap-2 group"
              variant="default"
              data-testid="button-open-command-center"
            >
              Open Governance Command Center
              <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function DataNode({
  angle,
  distance,
  label,
  type,
  status,
}: {
  angle: number;
  distance: number;
  label: string;
  type: string;
  status: string;
}) {
  const x = Math.cos((angle * Math.PI) / 180) * distance;
  const y = Math.sin((angle * Math.PI) / 180) * distance;

  const statusColors = {
    aligned: "bg-emerald-500",
    drift: "bg-amber-500",
    alert: "bg-red-500",
    warning: "bg-orange-500",
  };

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className="absolute flex flex-col items-center group cursor-pointer z-20"
      style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
      data-testid={`radar-node-${label.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <div
        className={`h-2.5 w-2.5 rounded-full ${statusColors[status as keyof typeof statusColors]} ring-4 ring-background shadow-lg transition-transform group-hover:scale-150`}
      />
      <div className="absolute top-4 scale-0 group-hover:scale-100 transition-all origin-top">
        <div className="bg-popover border text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap">
          {label}
        </div>
      </div>
    </motion.div>
  );
}

function SignalItem({
  title,
  impact,
  desc,
  action,
  link,
}: {
  title: string;
  impact: string;
  desc: string;
  action: string;
  link?: string;
}) {
  return (
    <div className="group flex items-start gap-4 p-3 rounded-xl hover:bg-muted/50 transition-all border border-transparent hover:border-primary/10">
      <div
        className={`mt-1 h-2 w-2 rounded-full shrink-0 ${impact === "High" ? "bg-red-500 animate-pulse" : "bg-primary"}`}
      />
      <div className="flex-1 space-y-1">
        <div className="flex items-start justify-between">
          <p className="text-sm font-bold leading-none">{title}</p>
          <Badge
            variant="outline"
            className={`text-[10px] h-4 ${impact === "High" ? "bg-red-50 text-red-600 border-red-200" : ""}`}
          >
            {impact} Impact
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
        <div className="pt-1">
          {link ? (
            <Link href={link}>
              <Button
                variant="link"
                className="p-0 h-auto text-[11px] font-bold text-primary group-hover:underline flex items-center gap-1"
              >
                {action} <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          ) : (
            <span className="text-[11px] font-bold text-primary cursor-pointer hover:underline flex items-center gap-1">
              {action} <ArrowRight className="h-3 w-3" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
