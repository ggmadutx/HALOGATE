import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PublicLayout } from "@/components/public/PublicLayout";
import { PLATFORM_STATS, PLATFORM_STATS_DISPLAY } from "@/lib/platform-constants";
import { BRIDGE_CORRIDORS } from "@/lib/crossBorderEngine";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Fingerprint,
  Network,
  Lock,
  Target,
  Gavel,
  ShieldCheck,
  Building2,
  Trash2,
  Zap,
  Globe,
  Workflow,
  Search,
  BadgeCheck,
  MapPin,
  Map,
} from "lucide-react";
import { BridgePicker } from "@/components/bridge/BridgePicker";

const features = [
  {
    id: "certification",
    label: "SOC 2 · ISO 27001 · HIPAA",
    icon: ShieldCheck,
    description: `Get SOC 2 Type II, ISO 27001, or HIPAA-ready in weeks. Evidence collection runs automatically. When your auditor arrives, the package is ready — Bitcoin-anchored so no one can dispute it.`,
    bullets: [
      "SOC 2 Type II ready in 12–16 weeks",
      "ISO 27001 + HIPAA on the same evidence trail",
      "Bitcoin-anchored audit trail no one can dispute",
    ],
  },
  {
    id: "cross-border",
    label: "Cross-Border Mapping",
    icon: Globe,
    description: `Tell us where you operate and where you're expanding. Halogate maps every applicable framework — NDPA, GDPR, MiCA, DORA, POPIA, FinCEN, state MTLs — and shows exactly where you stand in each jurisdiction.`,
    bullets: [
      "Instant framework mapping by jurisdiction",
      "Africa → EU → US coverage in one view",
      "See gaps the moment you enter a new market",
    ],
  },
  {
    id: "chain-evidence",
    label: "Auditor-Ready Evidence",
    icon: Network,
    description:
      "Every compliance action generates a tamper-evident audit trail anchored to the Bitcoin blockchain. SOC 2 auditors, ISO certification bodies, HIPAA reviewers — all get the same verifiable, immutable proof.",
    bullets: [
      "Tamper-evident audit trails",
      "Bitcoin-anchored evidence — mutable evidence is a liability",
      "Immutable proof for any regulator, any jurisdiction",
    ],
  },
];

function CrossBorderVisual() {
  const corridors = [
    {
      from: "🇳🇬",
      fromLabel: "Lagos",
      to: "🇩🇪",
      toLabel: "Frankfurt",
      tags: ["NDPA", "MiCA", "GDPR"],
    },
    { from: "🇰🇪", fromLabel: "Nairobi", to: "🇺🇸", toLabel: "New York", tags: ["Kenya DPA", "SEC"] },
    { from: "🇿🇦", fromLabel: "Cape Town", to: "🇪🇺", toLabel: "EU", tags: ["POPIA", "DORA"] },
  ];
  return (
    <div
      className="rounded-xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 border border-gray-200 dark:border-white/10 p-6 space-y-3"
      role="img"
      aria-label="Live corridor mesh showing regulatory corridors between Africa, EU, and US"
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-2 h-2 rounded-full bg-teal-500 dark:bg-teal-400 animate-pulse"
          aria-hidden="true"
        />
        <span className="text-xs font-mono text-teal-700 dark:text-teal-400 uppercase tracking-widest">
          Live corridor mesh
        </span>
      </div>
      {corridors.map((c, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 w-28 flex-shrink-0">
            <span className="text-lg leading-none" aria-hidden="true">
              {c.from}
            </span>
            <span className="text-xs text-gray-600 dark:text-gray-400 truncate">{c.fromLabel}</span>
          </div>
          <div className="flex-1 flex items-center gap-1 min-w-0">
            <div className="h-px flex-1 bg-gradient-to-r from-teal-500/50 to-teal-400/10" />
            <div className="flex gap-1 flex-shrink-0">
              {c.tags.map((t) => (
                <span
                  key={t}
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-500/20 whitespace-nowrap"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-teal-500/50 to-teal-400/10" />
          </div>
          <div className="flex items-center gap-1.5 w-28 flex-shrink-0 justify-end">
            <span className="text-xs text-gray-600 dark:text-gray-400 truncate">{c.toLabel}</span>
            <span className="text-lg leading-none" aria-hidden="true">
              {c.to}
            </span>
          </div>
        </div>
      ))}
      <div className="pt-3 border-t border-gray-200 dark:border-white/5 flex items-center justify-between text-[10px] font-mono text-gray-500 dark:text-gray-500">
        <span>11 corridors mapped</span>
        <span className="text-teal-600 dark:text-teal-500">75+ frameworks · 40+ jurisdictions</span>
      </div>
    </div>
  );
}

function UnifiedControlsVisual() {
  const frameworks = ["GDPR", "MiCA", "NDPA", "POPIA", "DORA"];
  const controls = [
    { name: "Access Management", hits: [true, true, true, true, false] },
    { name: "Data Encryption", hits: [true, false, true, true, true] },
    { name: "Audit Logging", hits: [true, true, true, false, true] },
    { name: "Incident Response", hits: [false, true, false, true, true] },
  ];
  return (
    <div
      className="rounded-xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 border border-gray-200 dark:border-white/10 p-5 overflow-x-auto"
      role="img"
      aria-label="Control matrix showing how one control satisfies multiple regulatory frameworks"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-indigo-500 dark:bg-indigo-400" aria-hidden="true" />
        <span className="text-xs font-mono text-indigo-700 dark:text-indigo-400 uppercase tracking-widest">
          Control matrix
        </span>
      </div>
      <table className="w-full text-xs min-w-[320px]">
        <thead>
          <tr>
            <th
              scope="col"
              className="text-left pb-2 text-gray-500 dark:text-gray-500 font-normal w-36"
            >
              Control
            </th>
            {frameworks.map((f) => (
              <th
                scope="col"
                key={f}
                className="pb-2 text-center text-gray-600 dark:text-gray-400 font-mono font-semibold px-1"
              >
                {f}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-white/5">
          {controls.map((row) => (
            <tr
              key={row.name}
              className="hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors"
            >
              <td className="py-2.5 pr-3 text-gray-700 dark:text-gray-300 font-medium">
                {row.name}
              </td>
              {row.hits.map((hit, j) => (
                <td key={j} className="py-2.5 text-center">
                  {hit ? (
                    <span
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-teal-100 dark:bg-teal-500/20 text-teal-700 dark:text-teal-400 text-[10px]"
                      aria-label="Satisfies"
                    >
                      ✓
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-gray-600 text-[10px]"
                      aria-label="Not applicable"
                    >
                      —
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pt-3 border-t border-gray-200 dark:border-white/5 text-[10px] font-mono text-gray-500 dark:text-gray-500 mt-1">
        <span className="text-indigo-600 dark:text-indigo-400">
          {PLATFORM_STATS.controls} controls
        </span>{" "}
        · one action satisfies multiple frameworks
      </div>
    </div>
  );
}

function ChainEvidenceVisual() {
  const blocks = [
    { label: "Policy Updated", hash: "3fa8…c12d", ts: "2026-04-07 09:12", status: "anchored" },
    { label: "Evidence Collected", hash: "b2e1…7f4a", ts: "2026-04-08 14:33", status: "anchored" },
    { label: "Audit Request", hash: "9c3d…a881", ts: "2026-04-09 08:05", status: "pending" },
  ];
  return (
    <div
      className="rounded-xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 border border-gray-200 dark:border-white/10 p-6 space-y-3"
      role="img"
      aria-label="Blockchain audit trail showing tamper-evident evidence blocks anchored to Bitcoin"
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse"
          aria-hidden="true"
        />
        <span className="text-xs font-mono text-amber-700 dark:text-amber-400 uppercase tracking-widest">
          Blockchain audit trail
        </span>
      </div>
      {blocks.map((b, i) => (
        <div key={i} className="relative">
          <div className="flex items-start gap-3 rounded-lg border border-gray-200 dark:border-white/8 bg-gray-50 dark:bg-white/[0.03] px-4 py-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                  {b.label}
                </span>
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${b.status === "anchored" ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20" : "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20"}`}
                >
                  {b.status === "anchored" ? "⛓ Anchored" : "⏳ Pending"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono text-gray-500 dark:text-gray-500">
                <span>{b.hash}</span>
                <span aria-hidden="true">·</span>
                <span>{b.ts}</span>
              </div>
            </div>
          </div>
          {i < blocks.length - 1 && (
            <div
              className="absolute left-6 -bottom-3 w-px h-3 bg-amber-300 dark:bg-amber-500/30"
              aria-hidden="true"
            />
          )}
        </div>
      ))}
      <div className="pt-3 border-t border-gray-200 dark:border-white/5 flex items-center gap-2 text-[10px] font-mono text-gray-500 dark:text-gray-500">
        <span className="text-amber-600 dark:text-amber-500">₿ Bitcoin-anchored</span>
        <span>· Tamper-evident · Verifiable by any regulator</span>
      </div>
    </div>
  );
}

const personas = [
  {
    title: "US Fintechs & Crypto Companies",
    subtitle: "SOC 2, ISO 27001, and HIPAA on one evidence trail",
    pain: "Close enterprise deals. Satisfy security questionnaires. Ship audit-ready evidence in weeks, not quarters.",
    icon: Building2,
  },
  {
    title: "CISOs & Security Teams",
    subtitle: "One platform for certification + evidence + monitoring",
    pain: "SOC 2, ISO 27001, and HIPAA on the same Bitcoin-anchored evidence trail.",
    icon: ShieldCheck,
  },
  {
    title: "Compliance & CCO",
    subtitle: "Multi-framework mapping, finally done right",
    pain: "One control satisfies SOC 2, ISO 27001, HIPAA, and MiCA. Stop duplicating effort.",
    icon: Gavel,
  },
  {
    title: "Cross-Border Expansion",
    subtitle: "Africa → EU → US when you're ready to scale",
    pain: "Built-in corridor intelligence. 70% of your compliance transfers — see what doesn't.",
    icon: Globe,
  },
];

const stats = PLATFORM_STATS_DISPLAY;

const howItWorks = [
  {
    step: "01",
    title: "Choose your certification target",
    description:
      "SOC 2 Type II, ISO 27001, or HIPAA — or all three. Tell us your jurisdictions and Halogate instantly maps every applicable control framework. US-first, globally ready.",
    icon: MapPin,
  },
  {
    step: "02",
    title: "See your gaps — automatically",
    description: `${PLATFORM_STATS.controls} controls monitored continuously. One control satisfies SOC 2, ISO 27001, HIPAA, and cross-border frameworks simultaneously. No duplication, no starting over.`,
    icon: Map,
  },
  {
    step: "03",
    title: "Generate your auditor package",
    description:
      "Evidence collection runs automatically. Bitcoin-anchored so it's tamper-evident and immutable. When your SOC 2 auditor or ISO certification body arrives, the package is ready in minutes.",
    icon: BadgeCheck,
  },
];

const frameworkSignals: Record<string, { short: string; flag: string }> = {
  gdpr: { short: "GDPR", flag: "🇪🇺" },
  mica: { short: "MiCA", flag: "🇪🇺" },
  dora: { short: "DORA", flag: "🇪🇺" },
  aiact: { short: "EU AI Act", flag: "🇪🇺" },
  ndpa: { short: "NDPA", flag: "🇳🇬" },
  popia: { short: "POPIA", flag: "🇿🇦" },
  kenya: { short: "Kenya DPA", flag: "🇰🇪" },
  iso: { short: "ISO 27001", flag: "🌐" },
};

export default function LandingDatabox() {
  const [activeFeature, setActiveFeature] = useState("certification");

  useEffect(() => {
    const previous = document.title;
    document.title = "Halogate | Cross-Border Compliance for Africa → EU → US";
    return () => {
      document.title = previous;
    };
  }, []);

  const currentFeature = features.find((f) => f.id === activeFeature) || features[0];
  const FeatureIcon = currentFeature.icon;

  return (
    <PublicLayout>
      {/* ── Hero ── */}
      <section className="pt-20 pb-24 px-6 relative z-10" aria-label="Hero">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Corridor pill — geography first */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-teal-500/10 border border-teal-500/20 mb-8">
            <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">
              🇳🇬 Africa
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-teal-500/60" />
            <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">🇪🇺 EU</span>
            <ArrowRight className="h-3.5 w-3.5 text-teal-500/60" />
            <span className="text-sm font-semibold text-teal-600 dark:text-teal-400">🇺🇸 US</span>
            <span className="text-[10px] font-mono text-teal-600/60 dark:text-teal-400/60 ml-1 uppercase tracking-wider">
              compliance corridor
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-6">
            {"Cross-border compliance "}
            <span
              style={{
                background: "linear-gradient(135deg, #2dd4bf 0%, #14b8a6 50%, #64FFDA 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              built for Africa → EU → US.
            </span>
          </h1>

          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-4">
            African fintechs and digital asset firms expanding into Europe and the US navigate three
            disconnected regulatory regimes. Halogate maps the full corridor — and shows exactly
            where compliance transfers between markets and where the gaps are.
          </p>

          {/* The core insight */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-gray-100 dark:bg-white/[0.05] border border-gray-200 dark:border-white/10 mb-8 text-sm text-gray-600 dark:text-gray-400">
            <span className="font-bold text-teal-600 dark:text-teal-400">~70%</span>
            of your compliance transfers between corridors — we show you what doesn't
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Button
              size="lg"
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 h-12 px-10 text-base text-white shadow-lg shadow-teal-500/20"
              data-testid="button-hero-request-demo"
              asChild
            >
              <Link href="/request-demo">
                Request a Demo
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-teal-500/40 text-teal-600 dark:text-teal-400 hover:bg-teal-500/10 hover:border-teal-500/60 h-12 px-8 text-base"
              data-testid="button-corridor-gap"
              asChild
            >
              <Link href="/cross-border-bridge">Map your Africa → EU gap →</Link>
            </Button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-500 mb-8">
            Five minutes. No commitment. No signup required for the free tools.
          </p>

          {/* Framework trust strip */}
          <div className="mb-10" data-testid="section-trust-strip">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4 font-semibold">
              Frameworks covered
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { label: "MiCA", region: "EU" },
                { label: "DORA", region: "EU" },
                { label: "SOC 2", region: "US" },
                { label: "ISO 27001", region: "Global" },
                { label: "HIPAA", region: "US" },
                { label: "GDPR", region: "EU" },
                { label: "NDPA", region: "Nigeria" },
                { label: "POPIA", region: "S.Africa" },
                { label: "FATF", region: "Global" },
                { label: "FSCA", region: "S.Africa" },
              ].map((fw) => (
                <span
                  key={fw.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 dark:bg-white/[0.05] border border-gray-200 dark:border-white/10 text-xs font-mono text-gray-600 dark:text-gray-400"
                  data-testid={`trust-badge-${fw.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {fw.label}
                  <span className="text-[9px] text-gray-400 dark:text-gray-600">{fw.region}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Dashboard mockup — jurisdiction-focused */}
          <div className="max-w-4xl mx-auto rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02] overflow-hidden shadow-2xl shadow-black/5 dark:shadow-black/30">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-white/[0.04] border-b border-gray-200 dark:border-white/10">
              <div className="w-3 h-3 rounded-full bg-red-400/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/70" />
              <div className="w-3 h-3 rounded-full bg-green-400/70" />
              <span className="text-xs text-gray-600 dark:text-gray-400 ml-2 font-mono">
                halogate — cross-border compliance
              </span>
            </div>
            <div className="p-6 md:p-8 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-4">
                  <div className="text-xs text-gray-500 mb-1 font-mono">Active Corridors</div>
                  <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">10</div>
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {["NG→EU", "ZA→EU", "KE→US"].map((j) => (
                      <span
                        key={j}
                        className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20"
                      >
                        {j}
                      </span>
                    ))}
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                      +7
                    </span>
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-4">
                  <div className="text-xs text-gray-500 mb-1 font-mono">Avg. Control Overlap</div>
                  <div className="text-2xl font-bold text-foreground">~70%</div>
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {["Shared", "Transfer", "Build"].map((f) => (
                      <span
                        key={f}
                        className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-4">
                  <div className="text-xs text-gray-500 mb-1 font-mono">Frameworks Mapped</div>
                  <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                    {PLATFORM_STATS.frameworks}
                  </div>
                  <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: "87%" }} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "🇳🇬 Nigeria → 🇪🇺 EU", value: "70%", pct: 70 },
                  { label: "🇿🇦 S. Africa → 🇪🇺 EU", value: "75%", pct: 75 },
                  { label: "🇲🇺 Mauritius → 🇪🇺 EU", value: "82%", pct: 82 },
                  { label: "🇺🇸 US → 🇪🇺 EU", value: "60%", pct: 60 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg bg-white dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 p-3"
                  >
                    <div className="text-[10px] text-gray-500 font-mono mb-1">{item.label}</div>
                    <div className="text-sm font-semibold text-foreground">
                      {item.value} overlap
                    </div>
                    <div className="mt-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                      <div
                        className="bg-teal-500 h-1 rounded-full"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Three-column differentiator ── */}
      <section
        className="py-16 px-6 border-t border-gray-200 dark:border-white/5 relative z-10"
        aria-label="Why Halogate"
        data-testid="section-differentiators"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400 mb-3">
              Why Halogate
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Three things no other compliance platform does together
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div
              className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-6 hover:border-teal-500/30 transition-all"
              data-testid="diff-cross-border"
            >
              <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/20 w-fit mb-4">
                <Globe className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Cross-border coverage</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Africa → EU → US in one platform. {BRIDGE_CORRIDORS.length} corridors mapped, 75+
                frameworks, 40+ jurisdictions. Enter a new market and see your gap analysis
                instantly.
              </p>
            </div>
            <div
              className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-6 hover:border-indigo-500/30 transition-all"
              data-testid="diff-griot-ai"
            >
              <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 w-fit mb-4">
                <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Griot AI</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                An AI compliance advisor trained on every framework we cover. Answers "what controls
                do I need for MiCA?" in seconds — not days of consultant time.
              </p>
            </div>
            <div
              className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-6 hover:border-amber-500/30 transition-all"
              data-testid="diff-traditional-crypto"
            >
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 w-fit mb-4">
                <Network className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Traditional + crypto</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                SOC 2, ISO 27001, HIPAA for traditional enterprise — plus MiCA, DORA, CARF, and CASP
                licensing pathways for digital asset firms. One platform covers both.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bridge Picker ROI Widget ── */}
      <section className="py-16 px-6 relative z-10" data-testid="section-bridge-picker">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-3 text-foreground">
              How much of your compliance transfers?
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Select where you operate and where you're expanding. Instant gap analysis.
            </p>
          </div>
          <BridgePicker mode="public" />
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {Object.values(frameworkSignals).map((fw) => (
              <div
                key={fw.short}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 text-xs font-mono text-gray-600 dark:text-gray-400"
              >
                <span>{fw.flag}</span>
                <span>{fw.short}</span>
              </div>
            ))}
          </div>

          {/* Africa → EU corridor teaser */}
          <div
            className="mt-10 rounded-xl border border-teal-500/30 bg-gradient-to-br from-teal-500/[0.06] to-transparent p-6 md:p-7"
            data-testid="card-africa-eu-teaser"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-5">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-3">
                  <span className="text-[10px] font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                    New · Africa → EU Corridor
                  </span>
                </div>
                <h3 className="text-lg md:text-xl font-bold mb-1 text-foreground">
                  Selling into the EU from South Africa, Nigeria, Kenya or Mauritius?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  One mesh maps your POPIA, NDPA, FSCA, or VAITOS posture to GDPR, MiCA, and DORA —
                  so you implement once and prove twice.
                </p>
              </div>
              <Button
                asChild
                className="bg-teal-600 hover:bg-teal-500 text-white border-0 shrink-0"
                data-testid="button-africa-eu-teaser"
              >
                <Link href="/africa-eu-readiness">
                  See the corridor
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Free Tools (moved up — strongest no-friction conversion lever) ── */}
      <section
        className="py-16 px-6 border-y border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] relative z-10"
        aria-label="Free tools"
        data-testid="section-free-tools"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Zap className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                Free Tools
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-3 text-foreground">
              Try before you buy. No signup required.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <Card
              className="border-amber-500/30 dark:border-amber-500/20 bg-white dark:bg-white/[0.02] hover:border-amber-500/50 transition-all"
              data-testid="card-tool-jurisdiction-mapper"
            >
              <CardContent className="p-6 flex flex-col gap-4">
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex-shrink-0">
                    <Globe className="w-5 h-5 text-amber-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-foreground">Jurisdiction Mapper</h3>
                      <Badge
                        variant="outline"
                        className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 font-mono text-[9px] uppercase"
                      >
                        Free
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Tell us where you operate. See every applicable framework instantly — NDPA,
                      GDPR, MiCA, POPIA, and more.
                    </p>
                    <Button
                      size="sm"
                      className="bg-amber-600 hover:bg-amber-500 text-white border-0"
                      asChild
                      data-testid="button-tool-jurisdiction-mapper"
                    >
                      <Link href="/market/mesh">
                        Map Your Jurisdictions
                        <ArrowRight className="ml-2 w-3.5 h-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card
              className="border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-teal-500/30 transition-all"
              data-testid="card-tool-pii-scanner"
            >
              <CardContent className="p-6 flex flex-col gap-4">
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/20 flex-shrink-0">
                    <Search className="w-5 h-5 text-teal-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-foreground">PII Scanner</h3>
                      <Badge
                        variant="outline"
                        className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20 font-mono text-[9px] uppercase"
                      >
                        Free
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Paste any text and see what we catch. SSNs, credit cards, PHI, emails — all
                      detected in milliseconds.
                    </p>
                    <Button
                      size="sm"
                      className="bg-teal-600 hover:bg-teal-500 text-white border-0"
                      asChild
                      data-testid="button-tool-pii-scanner"
                    >
                      <Link href="/free-scanner">
                        Try PII Scanner
                        <ArrowRight className="ml-2 w-3.5 h-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card
              className="border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-teal-500/30 transition-all"
              data-testid="card-tool-proof-verifier"
            >
              <CardContent className="p-6 flex flex-col gap-4">
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/20 flex-shrink-0">
                    <Fingerprint className="w-5 h-5 text-teal-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-foreground">Proof Verifier</h3>
                      <Badge
                        variant="outline"
                        className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20 font-mono text-[9px] uppercase"
                      >
                        Free
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Independently verify any cryptographic proof. No trust required — just math.
                    </p>
                    <Button
                      size="sm"
                      className="bg-teal-600 hover:bg-teal-500 text-white border-0"
                      asChild
                      data-testid="button-tool-proof-verifier"
                    >
                      <Link href="/verify">
                        Try Proof Verifier
                        <ArrowRight className="ml-2 w-3.5 h-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section
        className="py-12 px-6 border-t border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] relative z-10"
        aria-label="Platform stats"
        data-testid="section-stats"
      >
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center" data-testid={`stat-${index}`}>
                <div className="text-3xl md:text-4xl font-bold text-teal-600 dark:text-teal-400 mb-1">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Who It's For ── */}
      <section
        className="py-24 px-6 relative z-10"
        aria-label="Personas"
        data-testid="section-personas"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                Built For
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Built for regulated companies — US-first, globally ready
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Whether you need SOC 2 to close enterprise deals, HIPAA for health data, or
              cross-border intelligence for global expansion — one platform, one evidence trail.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {personas.map((persona, index) => {
              const Icon = persona.icon;
              return (
                <Card
                  key={index}
                  className="border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-teal-500/30 transition-all group"
                  data-testid={`card-persona-${index}`}
                >
                  <CardContent className="p-5">
                    <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/20 w-fit mb-4 group-hover:bg-teal-500/20 transition-colors">
                      <Icon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">{persona.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {persona.subtitle}
                    </p>
                    <p className="text-xs text-teal-600 dark:text-teal-400 font-medium">
                      {persona.pain}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section
        className="py-24 px-6 border-y border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] relative z-10"
        aria-label="How it works"
        data-testid="section-how-it-works"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Workflow className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                How It Works
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              From new market to audit-ready
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Three steps. No consultants required.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="relative" data-testid={`step-${step.step}`}>
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-teal-500/10 border-2 border-teal-500/30 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                      </div>
                      {index < howItWorks.length - 1 && (
                        <div className="hidden md:block w-px h-8 bg-gradient-to-b from-teal-500/30 to-transparent mt-2" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-mono text-teal-600 dark:text-teal-400 mb-1 uppercase tracking-wider">
                        Step {step.step}
                      </div>
                      <h3 className="text-lg font-bold text-foreground mb-2">{step.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-28 px-6 relative z-10" aria-label="Features">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <Target className="w-3.5 h-3.5 text-teal-500" />
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                Platform
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Certification. Evidence. Cross-border intelligence.
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              SOC 2, ISO 27001, and HIPAA on the same Bitcoin-anchored evidence trail — with
              cross-border corridor intelligence built in for when you expand globally.
            </p>
          </div>

          <div className="grid lg:grid-cols-[280px_1fr] gap-8">
            <div
              role="tablist"
              aria-label="Platform features"
              className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
            >
              {features.map((feature, index) => {
                const Icon = feature.icon;
                const isActive = activeFeature === feature.id;
                return (
                  <button
                    key={feature.id}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`feature-panel-${feature.id}`}
                    id={`feature-tab-${feature.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveFeature(feature.id)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                        e.preventDefault();
                        setActiveFeature(features[(index + 1) % features.length].id);
                      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                        e.preventDefault();
                        setActiveFeature(
                          features[(index - 1 + features.length) % features.length].id,
                        );
                      }
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left whitespace-nowrap lg:whitespace-normal transition-all flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 ${
                      isActive
                        ? "bg-teal-500/10 border border-teal-500/30 text-gray-900 dark:text-white"
                        : "bg-transparent border border-transparent text-gray-600 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/[0.03]"
                    }`}
                    data-testid={`feature-tab-${feature.id}`}
                  >
                    <Icon
                      className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-teal-500" : "text-gray-400 dark:text-gray-500"}`}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium">{feature.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id={`feature-panel-${activeFeature}`}
              aria-labelledby={`feature-tab-${activeFeature}`}
              tabIndex={0}
              className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <div className="p-8 md:p-10">
                <div className="flex items-start gap-4 mb-6">
                  <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/20 flex-shrink-0">
                    <FeatureIcon className="w-6 h-6 text-teal-500" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground mb-1">
                      {currentFeature.label}
                    </h3>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-6 text-base leading-relaxed">
                  {currentFeature.description}
                </p>
                <ul className="space-y-3 mb-8">
                  {currentFeature.bullets.map((bullet, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <Check className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700 dark:text-gray-300">{bullet}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2">
                  {activeFeature === "certification" && <UnifiedControlsVisual />}
                  {activeFeature === "cross-border" && <CrossBorderVisual />}
                  {activeFeature === "chain-evidence" && <ChainEvidenceVisual />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Proof of Deletion (differentiator) ── */}
      <section
        className="py-28 px-6 relative z-10"
        aria-label="Proof of Deletion"
        data-testid="section-proof-deletion"
      >
        <div className="max-w-5xl mx-auto">
          <div className="rounded-xl border border-purple-300 dark:border-purple-500/30 bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-purple-950/20 dark:via-gray-900/80 dark:to-indigo-950/20 overflow-hidden">
            <div className="p-8 md:p-12">
              <div className="grid md:grid-cols-[1fr_auto] gap-10 items-center">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 border border-purple-300 dark:border-purple-500/30 mb-6">
                    <span className="text-xs font-mono font-medium text-purple-700 dark:text-purple-300 uppercase tracking-wider">
                      Technical Differentiator
                    </span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">
                    Immutable evidence.
                    <br />
                    Provable deletion.
                  </h2>
                  <p className="text-gray-700 dark:text-gray-300 mb-8 text-lg">
                    Every jurisdiction demands proof. We anchor it to the blockchain.
                  </p>
                  <ul className="space-y-4 mb-8">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-600 dark:text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-800 dark:text-gray-200">
                        Bitcoin-anchored evidence trails for every compliance action
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-600 dark:text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-800 dark:text-gray-200">
                        Cryptographic proof of deletion — GDPR Art. 17 and NDPA compliant
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-purple-600 dark:text-purple-300 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-800 dark:text-gray-200">
                        Auditor-ready certificates that hold up in Lagos, Frankfurt, or New York
                      </span>
                    </li>
                  </ul>
                  <p className="text-sm text-purple-700/80 dark:text-purple-200/70">
                    {"Want to see it work? "}
                    <Link
                      href="/demos"
                      className="text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-100 underline underline-offset-2"
                      data-testid="link-differentiator-demo"
                    >
                      Try the live demo
                    </Link>
                  </p>
                </div>
                <div className="hidden md:flex flex-col items-center text-center gap-6">
                  <div className="w-28 h-28 rounded-full bg-gradient-to-br from-purple-500/10 to-indigo-500/10 dark:from-purple-500/20 dark:to-indigo-500/20 border border-purple-400/40 dark:border-purple-400/30 flex items-center justify-center">
                    <Trash2 className="w-12 h-12 text-purple-600 dark:text-purple-300" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        GDPR Art. 17
                      </p>
                      <p className="text-gray-500 dark:text-gray-400 text-xs">Right to Erasure</p>
                    </div>
                    <div className="text-gray-400 dark:text-gray-500 text-lg">×</div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">Immutable</p>
                      <p className="text-gray-500 dark:text-gray-400 text-xs">Blockchain Records</p>
                    </div>
                    <div className="pt-2">
                      <Badge className="bg-purple-500/10 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 border-purple-300 dark:border-purple-500/30">
                        = Solved
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── OCC Banking Banner ── */}
      <section className="px-6 pb-12 relative z-10" data-testid="section-occ-banner">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/occ-crypto-custody-audit-program"
            className="block"
            data-testid="link-occ-banner"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 rounded-xl border border-indigo-500/30 bg-white dark:bg-white/[0.02] hover:border-indigo-500/50 transition-all group">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex-shrink-0">
                  <Building2 className="w-5 h-5 text-indigo-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-foreground">
                      OCC Crypto Custody Audit Program
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 font-mono text-[9px] uppercase"
                    >
                      For Banks
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    127 controls across 8 examination domains for banks entering digital asset
                    custody
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 transition-colors flex-shrink-0" />
            </div>
          </Link>
        </div>
      </section>

      {/* ── Value & pricing teaser ── */}
      <section
        className="py-20 px-6 border-t border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] relative z-10"
        aria-label="Why Halogate"
        data-testid="section-pricing-teaser"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <span className="text-xs font-mono font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                Why Halogate
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              One platform. Every framework. Every corridor.
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Stop stitching tools, spreadsheets, and consultants together. Halogate runs your
              certification, evidence, and cross-border compliance on a single audit-ready trail.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            <div className="p-6 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
              <ShieldCheck className="w-6 h-6 text-teal-500 mb-3" />
              <h3 className="font-semibold text-foreground mb-1.5">Audit-ready in weeks</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                SOC 2, ISO 27001, and HIPAA evidence collected automatically and signed when your
                auditor logs in.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
              <Globe className="w-6 h-6 text-teal-500 mb-3" />
              <h3 className="font-semibold text-foreground mb-1.5">Cross-border by default</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                NDPA, GDPR, MiCA, DORA, POPIA, FinCEN, state MTLs — every jurisdiction mapped from
                one workspace.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02]">
              <Lock className="w-6 h-6 text-teal-500 mb-3" />
              <h3 className="font-semibold text-foreground mb-1.5">Tamper-proof evidence</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Bitcoin-anchored hashes mean your audit trail can be independently verified — not
                just trusted.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="outline" asChild data-testid="button-pricing">
              <Link href="/pricing">
                See pricing
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button variant="ghost" asChild data-testid="button-security-page">
              <Link href="/security">
                <Lock className="w-4 h-4 mr-2" />
                Security architecture
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section
        className="py-28 px-6 relative z-10"
        aria-label="Call to action"
        data-testid="section-cta"
      >
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Where does your company operate?
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-10 max-w-xl mx-auto">
            Tell us your jurisdictions. Five minutes. No commitment. See exactly which frameworks
            apply and where your gaps are.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 h-12 px-10 text-base text-white shadow-lg shadow-teal-500/20"
              data-testid="button-cta-get-started"
              asChild
            >
              <Link href="/request-demo">
                Get Started
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" data-testid="button-cta-demos" asChild>
              <Link href="/market/mesh">Explore Jurisdiction Mapper</Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
