export function CommandCenter() {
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
        {/* Single priority alert — replaces stacked banners */}
        <div className="flex-shrink-0 px-6 pt-4">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-sm text-amber-200">
              <span className="font-semibold">MICA deadline in 47 days.</span> 3 evidence items need
              your attention before the audit window opens.
            </span>
            <button className="ml-auto text-xs text-amber-400 font-medium hover:text-amber-300 whitespace-nowrap">
              View items →
            </button>
          </div>
        </div>

        {/* Top metrics bar — compact, not a full section */}
        <div className="flex-shrink-0 px-6 pt-3 grid grid-cols-4 gap-3">
          {[
            { label: "Compliance Score", value: "84%", color: "text-emerald-400", trend: "+2%" },
            { label: "Open Risks", value: "12", color: "text-amber-400", trend: "-3" },
            { label: "Evidence Gaps", value: "7", color: "text-rose-400", trend: "+1" },
            { label: "Corridors Active", value: "3/4", color: "text-violet-400", trend: "" },
          ].map(({ label, value, color, trend }) => (
            <div
              key={label}
              className="bg-white/[0.03] border border-white/5 rounded-lg px-4 py-2.5 flex items-center justify-between"
            >
              <div>
                <div className="text-xs text-slate-500 mb-0.5">{label}</div>
                <div className={`text-xl font-bold ${color}`}>{value}</div>
              </div>
              {trend && <div className="text-xs text-slate-500">{trend}</div>}
            </div>
          ))}
        </div>

        {/* Griot takes center stage */}
        <div className="flex-1 px-6 pt-4 pb-6 grid grid-cols-5 gap-4 min-h-0">
          {/* Griot Morning Brief — dominant, 3/5 */}
          <div className="col-span-3 flex flex-col bg-white/[0.03] border border-white/5 rounded-xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/5">
              <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center">
                <span className="text-sm">🦁</span>
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-200">Griot</div>
                <div className="text-xs text-slate-500">Morning Brief · Apr 9, 2026</div>
              </div>
              <div className="ml-auto">
                <span className="text-xs text-slate-600">AI · Powered</span>
              </div>
            </div>
            <div className="flex-1 px-5 py-4 space-y-4 overflow-auto">
              <p className="text-sm text-slate-300 leading-relaxed">
                Good morning. Your MICA compliance posture is{" "}
                <span className="text-emerald-400 font-medium">stable at 84%</span>. The EU-Africa
                corridor opened yesterday with no incidents.
              </p>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Today's priorities
                </div>
                {[
                  {
                    label: "Review AML transaction report — flagged 2 patterns",
                    tag: "Compliance",
                    urgent: true,
                  },
                  {
                    label: "Upload Q1 evidence pack for SOC 2 audit window",
                    tag: "Evidence",
                    urgent: false,
                  },
                  {
                    label: "FATF Travel Rule update affects US-EU corridor",
                    tag: "Regulatory",
                    urgent: false,
                  },
                ].map(({ label, tag, urgent }) => (
                  <div
                    key={label}
                    className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.03] border border-white/5"
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${urgent ? "bg-rose-400" : "bg-slate-600"}`}
                    />
                    <span className="text-sm text-slate-300 flex-1">{label}</span>
                    <span className="text-xs text-slate-600 bg-white/5 px-2 py-0.5 rounded-full">
                      {tag}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 placeholder-slate-600 outline-none"
                  placeholder="Ask Griot anything..."
                  readOnly
                />
                <button className="px-4 py-2 bg-violet-600 rounded-lg text-sm font-medium hover:bg-violet-500">
                  Ask
                </button>
              </div>
            </div>
          </div>

          {/* Right column — actions + Griot Vault */}
          <div className="col-span-2 flex flex-col gap-4">
            {/* Action items */}
            <div className="bg-white/[0.03] border border-white/5 rounded-xl flex-shrink-0">
              <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-200">Action Items</span>
                <span className="text-xs text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-full">
                  5 due
                </span>
              </div>
              <div className="px-4 py-3 space-y-2">
                {[
                  { label: "Complete MICA risk assessment", due: "In 2 days" },
                  { label: "Sign off on AML policy v3.1", due: "In 5 days" },
                  { label: "Submit travel rule attestation", due: "In 12 days" },
                ].map(({ label, due }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded border border-white/20 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-xs text-slate-300">{label}</div>
                      <div className="text-xs text-slate-600">{due}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Corridor health */}
            <div className="flex-1 bg-white/[0.03] border border-white/5 rounded-xl">
              <div className="px-4 py-3 border-b border-white/5">
                <span className="text-sm font-semibold text-slate-200">Corridor Health</span>
              </div>
              <div className="px-4 py-3 space-y-3">
                {[
                  { name: "EU–Africa", status: "Healthy", pct: 96, color: "bg-emerald-500" },
                  { name: "US–EU", status: "Degraded", pct: 71, color: "bg-amber-500" },
                  { name: "Africa–US", status: "Healthy", pct: 88, color: "bg-emerald-500" },
                ].map(({ name, status, pct, color }) => (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-300">{name}</span>
                      <span className="text-xs text-slate-500">
                        {status} · {pct}%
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
        </div>
      </main>
    </div>
  );
}
