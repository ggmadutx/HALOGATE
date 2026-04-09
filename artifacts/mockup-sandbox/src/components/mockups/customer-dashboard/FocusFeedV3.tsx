const CheckCircle = ({ done }: { done?: boolean }) => (
  <div
    className={`w-5 h-5 rounded-full flex-shrink-0 border flex items-center justify-center ${
      done
        ? "border-emerald-500/60 bg-emerald-500/15"
        : "border-white/10 bg-transparent"
    }`}
  >
    {done && (
      <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3">
        <path d="M2 6l3 3 5-5" stroke="#34d399" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);

const FrameworkPill = ({ name }: { name: string }) => (
  <span className="text-[10px] px-1.5 py-px rounded bg-slate-700/60 text-slate-400 border border-white/[0.06] font-medium">
    {name}
  </span>
);

export function FocusFeedV3() {
  return (
    <div className="flex h-screen bg-[#07091530] text-white font-sans overflow-hidden"
      style={{ backgroundColor: "#07091f" }}>
      {/* Sidebar nav */}
      <aside className="w-52 flex-shrink-0 border-r border-white/[0.06] flex flex-col"
        style={{ backgroundColor: "#0a0e1e" }}>
        <div className="px-4 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="relative w-7 h-7">
              <div className="absolute inset-0 rounded-lg bg-violet-600/30 blur-sm" />
              <div className="relative w-7 h-7 rounded-lg bg-violet-600/20 border border-violet-500/40 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-sm bg-violet-400" />
              </div>
            </div>
            <span className="font-bold text-sm text-white tracking-tight">Halogate</span>
          </div>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-px">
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
              className={`px-3 py-2 rounded-lg text-sm cursor-pointer flex items-center justify-between ${
                active
                  ? "bg-violet-500/15 text-violet-200 font-medium"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
              }`}
            >
              <span>{label}</span>
              {label === "Evidence Hub" && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              )}
              {label === "Risk & Controls" && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              )}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/[0.06]">
          <div className="rounded-lg bg-white/[0.03] border border-white/[0.05] p-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[10px] font-bold text-emerald-300 flex-shrink-0">
                AC
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-300 font-medium truncate">Acme Corp</div>
                <div className="text-[10px] text-slate-500">Admin · Free trial</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <div className="flex-shrink-0 border-b border-white/[0.06] px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <h1 className="text-base font-semibold text-white/95">Good morning, Acme</h1>
            <span className="text-xs text-slate-500">Apr 9, 2026</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Active frameworks */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06]">
              <span className="text-[10px] text-slate-500">Frameworks:</span>
              {["SOC 2", "MICA", "GDPR"].map((f) => (
                <span
                  key={f}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/20"
                >
                  {f}
                </span>
              ))}
            </div>
            <button className="px-3 py-1.5 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-500 font-medium">
              + New Task
            </button>
          </div>
        </div>

        {/* Griot morning brief strip */}
        <div className="flex-shrink-0 mx-6 my-3 rounded-xl border border-violet-500/20 bg-gradient-to-r from-violet-950/60 via-violet-900/20 to-transparent">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-base leading-none">
              🦁
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">
                  Griot · Morning Brief
                </span>
                <span className="text-[10px] text-slate-600">just now</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed truncate">
                FATF Travel Rule update (May 15) requires US–EU corridor changes. MICA deadline in 47 days — 3 sub-tasks open. Your SOC 2 window opens July 1.
              </p>
            </div>
            <button className="flex-shrink-0 flex items-center gap-1 text-[11px] text-violet-400 hover:text-violet-300 pl-4">
              <span>Read more</span>
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className="w-3 h-3">
                <path d="M2 6h8M6 2l4 4-4 4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Two-column content area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Feed — left 65% */}
          <div className="flex-1 flex flex-col overflow-hidden border-r border-white/[0.06]">
            <div className="flex items-center justify-between px-6 py-2.5 border-b border-white/[0.04]">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                  Priority Queue
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">
                  3 active
                </span>
              </div>
              <button className="text-[11px] text-slate-500 hover:text-slate-300 flex items-center gap-1">
                Sort by due date
                <svg viewBox="0 0 12 12" fill="currentColor" className="w-2.5 h-2.5">
                  <path d="M6 8L2 4h8L6 8z" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-auto px-6 py-4 space-y-2">
              {/* Urgent row */}
              <div className="group flex items-start gap-3 p-3.5 rounded-xl border border-rose-500/25 bg-rose-500/[0.05] hover:bg-rose-500/[0.08] cursor-pointer">
                <CheckCircle />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                      Urgent
                    </span>
                    <FrameworkPill name="MICA" />
                    <span className="text-[10px] text-rose-400/60 ml-auto flex-shrink-0">
                      Due in 2 days
                    </span>
                  </div>
                  <p className="text-sm font-medium text-white/90 leading-snug">
                    Complete MICA risk assessment — 47 days to regulatory deadline
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    3 sub-tasks open · AML report needs review first
                  </p>
                  <div className="flex gap-2 mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="px-3 py-1 text-[11px] bg-rose-600 rounded-lg text-white hover:bg-rose-500">
                      Open Assessment
                    </button>
                    <button className="px-3 py-1 text-[11px] border border-white/[0.08] rounded-lg text-violet-400">
                      Ask Griot
                    </button>
                  </div>
                </div>
              </div>

              {/* Standard tasks */}
              {[
                {
                  tag: "Evidence",
                  tagColor: "text-amber-400",
                  borderColor: "border-amber-500/20",
                  framework: "SOC 2",
                  title: "Upload Q1 evidence pack for SOC 2 audit window",
                  detail: "5 documents pending · Audit window opens July 1",
                  due: "5 days",
                  done: false,
                },
                {
                  tag: "Policy",
                  tagColor: "text-blue-400",
                  borderColor: "border-blue-500/20",
                  framework: "AML",
                  title: "Sign off on AML policy v3.1",
                  detail: "Compliance team approved · Waiting for signature",
                  due: "5 days",
                  done: false,
                },
                {
                  tag: "Corridors",
                  tagColor: "text-emerald-400",
                  borderColor: "border-emerald-500/20",
                  framework: "FATF",
                  title: "Submit Travel Rule attestation for US–EU corridor",
                  detail: "Required quarterly · Previous attestation expires Apr 30",
                  due: "12 days",
                  done: false,
                },
                {
                  tag: "Policy",
                  tagColor: "text-slate-400",
                  borderColor: "border-white/[0.06]",
                  framework: "GDPR",
                  title: "Review GDPR article 30 processing records",
                  detail: "Annual review due · Last updated Mar 2025",
                  due: "18 days",
                  done: true,
                },
              ].map(({ tag, tagColor, borderColor, framework, title, detail, due, done }) => (
                <div
                  key={title}
                  className={`group flex items-start gap-3 p-3.5 rounded-xl border ${borderColor} bg-white/[0.02] hover:bg-white/[0.04] cursor-pointer ${done ? "opacity-40" : ""}`}
                >
                  <CheckCircle done={done} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-[10px] font-semibold ${tagColor} uppercase tracking-wider`}>
                        {tag}
                      </span>
                      <FrameworkPill name={framework} />
                      <span className="text-[10px] text-slate-600 ml-auto flex-shrink-0">
                        Due in {due}
                      </span>
                    </div>
                    <p className={`text-sm leading-snug ${done ? "line-through text-slate-400" : "text-slate-200 font-medium"}`}>
                      {title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right sidebar — 35% */}
          <div className="w-60 flex-shrink-0 flex flex-col" style={{ backgroundColor: "#0a0e1e" }}>
            {/* Health hero */}
            <div className="flex-shrink-0 px-5 pt-4 pb-4 border-b border-white/[0.06]">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Health</div>
              <div className="flex items-center gap-4">
                {/* Arc ring */}
                <div className="relative w-16 h-16 flex-shrink-0">
                  <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                    <circle cx={32} cy={32} r={26} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6} />
                    <circle
                      cx={32}
                      cy={32}
                      r={26}
                      fill="none"
                      stroke="#34d399"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 26 * 0.84} ${2 * Math.PI * 26}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold text-emerald-400 tabular-nums">84%</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-emerald-500 flex items-center gap-1 mb-1">
                    <span>↑ +2% this week</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Target: <span className="text-slate-400">90%</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    SOC 2: <span className="text-emerald-400">ready</span>
                  </div>
                </div>
              </div>

              {/* Compact metric strip */}
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {[
                  { label: "Risks", value: "12", color: "text-amber-400" },
                  { label: "Gaps", value: "7", color: "text-rose-400" },
                  { label: "Corridors", value: "3/4", color: "text-violet-400" },
                  { label: "Controls", value: "94%", color: "text-emerald-400" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between rounded-lg bg-white/[0.03] border border-white/[0.04] px-2.5 py-1.5">
                    <span className="text-[10px] text-slate-500">{label}</span>
                    <span className={`text-xs font-bold tabular-nums ${color}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Corridors */}
            <div className="flex-shrink-0 px-5 py-4 border-b border-white/[0.06]">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Corridors</div>
              <div className="space-y-2.5">
                {[
                  { name: "EU–Africa", pct: 96, color: "bg-emerald-500", tc: "text-emerald-400" },
                  { name: "US–EU", pct: 71, color: "bg-amber-500", tc: "text-amber-400" },
                  { name: "Africa–US", pct: 88, color: "bg-emerald-500", tc: "text-emerald-400" },
                ].map(({ name, pct, color, tc }) => (
                  <div key={name} className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 w-20 flex-shrink-0">{name}</span>
                    <div className="flex-1 h-1 bg-white/[0.06] rounded-full">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className={`text-[10px] font-medium tabular-nums ${tc} w-7 text-right flex-shrink-0`}>{pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ask Griot — expanded to fill remaining space */}
            <div className="flex-1 flex flex-col px-5 py-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-base leading-none">🦁</span>
                <span className="text-xs font-semibold text-violet-300">Ask the Vault</span>
                <span className="ml-auto text-[10px] text-violet-500/60 bg-violet-500/10 px-1.5 py-0.5 rounded">
                  RAG
                </span>
              </div>

              {/* Chat history area */}
              <div className="flex-1 rounded-xl bg-white/[0.02] border border-white/[0.05] p-3 mb-3 flex flex-col gap-2 overflow-hidden">
                <div className="flex gap-2">
                  <div className="w-5 h-5 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0 text-[10px]">
                    🦁
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Your fastest path to 90% is resolving the 7 evidence gaps. I can generate an upload checklist.
                  </p>
                </div>
                <div className="flex gap-2 justify-end">
                  <p className="text-[11px] text-slate-400 bg-white/[0.04] rounded-lg px-2.5 py-1.5">
                    What's the MICA deadline status?
                  </p>
                </div>
                <div className="flex gap-2">
                  <div className="w-5 h-5 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0 text-[10px]">
                    🦁
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    MICA assessment due in 47 days (Jun 8). 3 sub-tasks remain — I've prioritised AML report first.
                  </p>
                </div>
              </div>

              <div className="flex gap-1.5">
                <input
                  className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none"
                  placeholder="Ask anything..."
                  readOnly
                />
                <button className="px-2.5 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg flex-shrink-0">
                  <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5">
                    <path d="M7 12V2M7 2L3 6M7 2L11 6" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
