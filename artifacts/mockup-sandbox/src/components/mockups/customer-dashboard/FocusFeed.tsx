export function FocusFeed() {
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

      {/* Main content — feed layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left: Prioritized action feed (60%) */}
        <div className="flex-1 flex flex-col border-r border-white/5 overflow-hidden">
          {/* Page header */}
          <div className="flex-shrink-0 px-6 py-4 flex items-center justify-between border-b border-white/5">
            <div>
              <h1 className="text-lg font-semibold text-slate-100">Good morning, Acme</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Apr 9, 2026 · 3 items need attention today
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 text-xs text-slate-400 border border-white/10 rounded-md hover:bg-white/5">
                Filter
              </button>
              <button className="px-3 py-1.5 text-xs bg-violet-600 text-white rounded-md hover:bg-violet-500">
                New Task
              </button>
            </div>
          </div>

          {/* Feed items */}
          <div className="flex-1 overflow-auto px-6 py-4 space-y-3">
            {/* Urgent item with inline alert */}
            <div className="border border-rose-500/30 bg-rose-500/5 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">⚠️</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-rose-400 uppercase tracking-wide">
                      Urgent · MICA
                    </span>
                    <span className="text-xs text-slate-600">Due in 2 days</span>
                  </div>
                  <p className="text-sm font-medium text-slate-200">
                    Complete MICA risk assessment — 47 days to deadline
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Griot flagged 3 open sub-tasks. AML transaction report needs review first.
                  </p>
                  <div className="flex gap-2 mt-3">
                    <button className="px-3 py-1.5 text-xs bg-rose-600 rounded-md text-white hover:bg-rose-500">
                      Open Assessment
                    </button>
                    <button className="px-3 py-1.5 text-xs border border-white/10 rounded-md text-slate-400 hover:bg-white/5">
                      Ask Griot
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Griot insight card — embedded in feed */}
            <div className="border border-violet-500/20 bg-violet-500/5 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">🦁</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-violet-400">
                      Griot · AI Insight
                    </span>
                    <span className="text-xs text-slate-600">Just now</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    FATF Travel Rule update (effective May 15) will require changes to your US-EU
                    corridor data flows. I've drafted a remediation plan — review it before the
                    corridor health drops below 70%.
                  </p>
                  <button className="mt-2 text-xs text-violet-400 hover:text-violet-300">
                    View remediation plan →
                  </button>
                </div>
              </div>
            </div>

            {/* Standard task items */}
            {[
              {
                icon: "📄",
                tag: "Evidence",
                tagColor: "text-amber-400",
                title: "Upload Q1 evidence pack for SOC 2 audit window",
                detail: "5 documents pending upload. Audit window opens July 1.",
                due: "Due in 5 days",
              },
              {
                icon: "✍️",
                tag: "Policy",
                tagColor: "text-blue-400",
                title: "Sign off on AML policy v3.1",
                detail: "Compliance team has approved. Waiting for your signature.",
                due: "Due in 5 days",
              },
              {
                icon: "🔗",
                tag: "Corridors",
                tagColor: "text-emerald-400",
                title: "Submit Travel Rule attestation for US-EU corridor",
                detail: "Required quarterly. Previous attestation expires Apr 30.",
                due: "Due in 12 days",
              },
            ].map(({ icon, tag, tagColor, title, detail, due }) => (
              <div key={title} className="border border-white/5 bg-white/[0.02] rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">{icon}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold ${tagColor} uppercase tracking-wide`}>
                        {tag}
                      </span>
                      <span className="text-xs text-slate-600">{due}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-200">{title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{detail}</p>
                  </div>
                  <button className="text-xs text-slate-600 border border-white/10 rounded-md px-2 py-1 hover:bg-white/5">
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right sidebar — status (40%) */}
        <div className="w-72 flex-shrink-0 flex flex-col overflow-hidden">
          {/* Health score */}
          <div className="flex-shrink-0 p-4 border-b border-white/5">
            <div className="text-xs text-slate-500 mb-2 uppercase tracking-wider">
              Compliance Health
            </div>
            <div className="flex items-end gap-3">
              <div className="text-4xl font-bold text-emerald-400">84%</div>
              <div className="text-xs text-emerald-500 pb-1.5">↑ +2% this week</div>
            </div>
            <div className="h-2 bg-white/5 rounded-full mt-3">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: "84%" }} />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-xs text-slate-600">Target: 90%</span>
              <span className="text-xs text-emerald-500">SOC 2 ready</span>
            </div>
          </div>

          {/* Metrics grid */}
          <div className="flex-shrink-0 p-4 border-b border-white/5 grid grid-cols-2 gap-2">
            {[
              { label: "Open Risks", value: "12", color: "text-amber-400" },
              { label: "Evidence Gaps", value: "7", color: "text-rose-400" },
              { label: "Corridors", value: "3/4", color: "text-violet-400" },
              { label: "Controls", value: "94%", color: "text-emerald-400" },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
                <div className="text-xs text-slate-500 mb-0.5">{label}</div>
                <div className={`text-lg font-bold ${color}`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Corridor health */}
          <div className="flex-shrink-0 p-4 border-b border-white/5">
            <div className="text-xs text-slate-500 mb-3 uppercase tracking-wider">Corridors</div>
            <div className="space-y-2.5">
              {[
                { name: "EU–Africa", pct: 96, color: "bg-emerald-500" },
                { name: "US–EU", pct: 71, color: "bg-amber-500" },
                { name: "Africa–US", pct: 88, color: "bg-emerald-500" },
              ].map(({ name, pct, color }) => (
                <div key={name}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-slate-400">{name}</span>
                    <span className="text-xs text-slate-600">{pct}%</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full">
                    <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ask Griot compact panel */}
          <div className="flex-1 p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm">🦁</span>
              <span className="text-xs font-semibold text-violet-300">Ask the Vault</span>
            </div>
            <div className="flex-1 bg-white/[0.02] border border-white/5 rounded-lg p-3 mb-2 text-xs text-slate-500 italic">
              "What's the fastest path to 90% compliance score?"
            </div>
            <div className="flex gap-1.5">
              <input
                className="flex-1 bg-white/5 border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-slate-300 placeholder-slate-600 outline-none"
                placeholder="Ask anything..."
                readOnly
              />
              <button className="px-3 py-1.5 bg-violet-600 rounded-md text-xs hover:bg-violet-500">
                ↑
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
