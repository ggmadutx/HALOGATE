import { useState } from "react";

export function HubSpoke() {
  const [tab, setTab] = useState("overview");

  return (
    <div className="flex min-h-screen bg-[#0a0f1e] text-white font-sans">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-[#0d1526] border-r border-white/5 flex flex-col">
        <div className="px-5 py-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-violet-500/20 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-violet-400" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-violet-100">Halogate</span>
          </div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-0.5">
          {[
            { label: "Dashboard", active: true },
            { label: "Evidence Hub" },
            { label: "Risk & Controls" },
            { label: "Corridors" },
            { label: "Reports" },
            { label: "Settings" },
          ].map(({ label, active }) => (
            <div
              key={label}
              className={`px-3 py-2 rounded-md text-sm cursor-pointer ${
                active
                  ? "bg-violet-500/15 text-violet-300 font-medium"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              {label}
            </div>
          ))}
        </nav>
        <div className="p-3 border-t border-white/5">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs font-bold text-emerald-400">
              A
            </div>
            <div className="text-xs text-slate-400">Acme Corp</div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Hub header — org health at a glance */}
        <div className="flex-shrink-0 px-8 py-5 border-b border-white/5 bg-gradient-to-r from-[#0d1526] to-transparent">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-slate-100">Acme Corp</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Virtual Asset Service Provider · EU-Africa-US mesh
              </p>
            </div>
            {/* Health score ring — prominent */}
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-xs text-slate-500 mb-1">Compliance Health</div>
                <div className="text-3xl font-bold text-emerald-400">84%</div>
                <div className="text-xs text-emerald-600">↑ +2% this week</div>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-emerald-500/30 flex items-center justify-center relative">
                <div className="text-lg font-bold text-emerald-400">84</div>
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-white/5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray={`${0.84 * 175.9} 175.9`}
                    className="text-emerald-500"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-rose-400" />
                  <span className="text-xs text-slate-400">7 evidence gaps</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="text-xs text-slate-400">12 open risks</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-violet-400" />
                  <span className="text-xs text-slate-400">47d to MICA</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex-shrink-0 flex items-center gap-0 px-8 border-b border-white/5 bg-[#0a0f1e]">
          {[
            { id: "overview", label: "Overview" },
            { id: "compliance", label: "Compliance" },
            { id: "ai", label: "AI Insights" },
            { id: "evidence", label: "Evidence" },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === id
                  ? "border-violet-500 text-violet-300"
                  : "border-transparent text-slate-500 hover:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab content — progressive disclosure */}
        <div className="flex-1 overflow-auto px-8 py-6">
          {tab === "overview" && (
            <div className="space-y-5">
              {/* Griot brief — compact, not dominant */}
              <div className="flex items-start gap-4 p-4 bg-violet-500/5 border border-violet-500/15 rounded-xl">
                <span className="text-2xl flex-shrink-0">🦁</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-semibold text-violet-300">
                      Griot · Morning Brief
                    </span>
                    <span className="text-xs text-slate-600">Apr 9, 2026</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Your MICA deadline is in 47 days. Three evidence items need attention before the
                    audit window opens July 1. EU-Africa corridor is healthy at 96%. US-EU showing
                    degradation — Travel Rule update may be the cause.
                  </p>
                  <button className="mt-2 text-xs text-violet-400 hover:text-violet-300">
                    Ask Griot a question →
                  </button>
                </div>
              </div>

              {/* Two-column grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Actions needed */}
                <div className="bg-white/[0.02] border border-white/5 rounded-xl">
                  <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-200">Actions Needed</span>
                    <span className="text-xs text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-full">
                      5 due
                    </span>
                  </div>
                  <div className="p-4 space-y-2.5">
                    {[
                      { label: "Complete MICA risk assessment", due: "2 days", urgent: true },
                      { label: "Upload Q1 evidence pack", due: "5 days", urgent: false },
                      { label: "Sign AML policy v3.1", due: "5 days", urgent: false },
                      { label: "Travel Rule attestation (US-EU)", due: "12 days", urgent: false },
                    ].map(({ label, due, urgent }) => (
                      <div key={label} className="flex items-center gap-3">
                        <div
                          className={`w-4 h-4 rounded border flex-shrink-0 ${urgent ? "border-rose-500/50 bg-rose-500/10" : "border-white/20"}`}
                        />
                        <div className="flex-1">
                          <div className="text-xs text-slate-300">{label}</div>
                          <div className={`text-xs ${urgent ? "text-rose-400" : "text-slate-600"}`}>
                            Due in {due}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Corridor health */}
                <div className="bg-white/[0.02] border border-white/5 rounded-xl">
                  <div className="px-4 py-3 border-b border-white/5">
                    <span className="text-sm font-semibold text-slate-200">Corridor Health</span>
                  </div>
                  <div className="p-4 space-y-4">
                    {[
                      { name: "EU–Africa", status: "Healthy", pct: 96, color: "bg-emerald-500" },
                      { name: "US–EU", status: "Degraded", pct: 71, color: "bg-amber-500" },
                      { name: "Africa–US", status: "Healthy", pct: 88, color: "bg-emerald-500" },
                      { name: "US–Africa", status: "Inactive", pct: 0, color: "bg-slate-600" },
                    ].map(({ name, status, pct, color }) => (
                      <div key={name}>
                        <div className="flex justify-between mb-1.5">
                          <span className="text-xs text-slate-300">{name}</span>
                          <span
                            className={`text-xs ${status === "Healthy" ? "text-emerald-400" : status === "Degraded" ? "text-amber-400" : "text-slate-600"}`}
                          >
                            {status} {pct > 0 ? `· ${pct}%` : ""}
                          </span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full">
                          <div
                            className={`h-full ${color} rounded-full`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Metrics row */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  {
                    label: "Compliance Score",
                    value: "84%",
                    color: "text-emerald-400",
                    sub: "Target: 90%",
                  },
                  {
                    label: "Open Risks",
                    value: "12",
                    color: "text-amber-400",
                    sub: "3 high priority",
                  },
                  {
                    label: "Evidence Gaps",
                    value: "7",
                    color: "text-rose-400",
                    sub: "Pre-audit: 47d",
                  },
                  {
                    label: "Controls Passing",
                    value: "94%",
                    color: "text-violet-400",
                    sub: "SOC 2 TSC",
                  },
                ].map(({ label, value, color, sub }) => (
                  <div
                    key={label}
                    className="bg-white/[0.02] border border-white/5 rounded-xl px-4 py-3"
                  >
                    <div className="text-xs text-slate-500 mb-1">{label}</div>
                    <div className={`text-2xl font-bold ${color}`}>{value}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "compliance" && (
            <div className="flex items-center justify-center h-64 text-slate-600 text-sm">
              Compliance view — frameworks, control status, audit timeline
            </div>
          )}
          {tab === "ai" && (
            <div className="flex items-center justify-center h-64 text-slate-600 text-sm">
              AI Insights — Griot analysis, recommendations, Ask the Vault
            </div>
          )}
          {tab === "evidence" && (
            <div className="flex items-center justify-center h-64 text-slate-600 text-sm">
              Evidence Hub — document library, gaps, submissions
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
