const PriorityDot = ({ level }: { level: "urgent" | "griot" | "normal" }) => {
  const colors = {
    urgent: "bg-rose-500",
    griot: "bg-violet-500",
    normal: "bg-slate-600",
  };
  return (
    <span
      className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${colors[level]}`}
    />
  );
};

const NavIcon = ({ name }: { name: string }) => {
  const paths: Record<string, string> = {
    Dashboard:
      "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    Evidence:
      "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    Risk: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
    Corridors:
      "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064",
    Reports:
      "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    Settings:
      "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
  };
  const d = paths[name] ?? paths.Dashboard;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4 flex-shrink-0"
    >
      <path d={d} />
    </svg>
  );
};

export function FocusFeedV2() {
  return (
    <div className="flex h-screen bg-[#080d1a] text-white font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-52 flex-shrink-0 bg-[#0b1120] border-r border-white/[0.06] flex flex-col">
        <div className="px-4 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/40 to-violet-700/20 border border-violet-500/30 flex items-center justify-center">
              <div className="w-3 h-3 rounded-sm bg-violet-400" />
            </div>
            <span className="font-semibold text-sm text-white/90 tracking-tight">Halogate</span>
          </div>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-px">
          {[
            { label: "Dashboard", key: "Dashboard", active: true },
            { label: "Evidence Hub", key: "Evidence" },
            { label: "Risk & Controls", key: "Risk" },
            { label: "Corridors", key: "Corridors" },
            { label: "Reports", key: "Reports" },
            { label: "Settings", key: "Settings" },
          ].map(({ label, key, active }) => (
            <div
              key={label}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                active
                  ? "bg-violet-500/15 text-violet-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
              }`}
            >
              <NavIcon name={key} />
              <span className={active ? "font-medium" : ""}>{label}</span>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white/[0.04] cursor-pointer">
            <div className="w-6 h-6 rounded-full bg-emerald-500/25 border border-emerald-500/30 flex items-center justify-center text-[10px] font-bold text-emerald-300">
              AC
            </div>
            <div>
              <div className="text-xs text-slate-300 font-medium">Acme Corp</div>
              <div className="text-[10px] text-slate-500">Admin</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex overflow-hidden">
        {/* Feed column */}
        <div className="flex-1 flex flex-col border-r border-white/[0.06] overflow-hidden">
          {/* Header */}
          <div className="flex-shrink-0 px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <div>
              <h1 className="text-base font-semibold text-white/95">Good morning, Acme</h1>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                <span>Apr 9, 2026</span>
                <span className="text-slate-700">·</span>
                <span className="text-amber-400/80">3 items need attention</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 border border-white/[0.08] rounded-lg hover:bg-white/[0.04]">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                  <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
                </svg>
                Filter
              </button>
              <button className="px-3 py-1.5 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-500 font-medium">
                + New Task
              </button>
            </div>
          </div>

          {/* Feed */}
          <div className="flex-1 overflow-auto px-6 py-5 space-y-4">
            {/* TODAY section */}
            <div className="flex items-center gap-3 mb-1">
              <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
                Today
              </span>
              <div className="flex-1 h-px bg-white/[0.04]" />
              <span className="text-[10px] text-slate-600">3 pending</span>
            </div>

            {/* Urgent */}
            <div className="rounded-xl border border-rose-500/25 bg-gradient-to-r from-rose-500/[0.07] to-transparent p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-500/25 flex items-center justify-center">
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-3.5 h-3.5 text-rose-400"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                        Urgent
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/20">
                        MICA
                      </span>
                    </div>
                    <span className="text-[10px] text-rose-400/60 flex-shrink-0">
                      Due in 2 days
                    </span>
                  </div>
                  <p className="text-sm font-medium text-white/90 leading-snug">
                    Complete MICA risk assessment — 47 days to deadline
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Griot flagged 3 open sub-tasks. AML transaction report needs review first.
                  </p>
                  <div className="flex gap-2 mt-3">
                    <button className="px-3 py-1.5 text-[11px] bg-rose-600 hover:bg-rose-500 rounded-lg text-white font-medium">
                      Open Assessment
                    </button>
                    <button className="px-3 py-1.5 text-[11px] border border-white/[0.08] rounded-lg text-violet-400 hover:bg-white/[0.04]">
                      Ask Griot
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Griot insight — refined */}
            <div className="rounded-xl border border-violet-500/20 bg-gradient-to-r from-violet-500/[0.06] to-transparent p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <div className="w-7 h-7 rounded-full bg-violet-500/20 border border-violet-500/25 flex items-center justify-center text-sm leading-none">
                    🦁
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">
                        Griot
                      </span>
                      <span className="text-[10px] text-slate-600">AI insight · just now</span>
                    </div>
                    <PriorityDot level="griot" />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    FATF Travel Rule update (effective May 15) will require changes to your US–EU
                    corridor data flows. I've drafted a remediation plan — review it before corridor
                    health drops below 70%.
                  </p>
                  <button className="mt-2 text-[11px] text-violet-400 hover:text-violet-300 flex items-center gap-1">
                    View remediation plan
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      className="w-3 h-3"
                    >
                      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Divider — upcoming */}
            <div className="flex items-center gap-3 pt-1">
              <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
                Upcoming
              </span>
              <div className="flex-1 h-px bg-white/[0.04]" />
            </div>

            {/* Standard items — left accent border style */}
            {[
              {
                tag: "Evidence",
                tagColor: "text-amber-400",
                accentColor: "border-amber-500/50",
                title: "Upload Q1 evidence pack for SOC 2 audit window",
                detail: "5 documents pending upload. Audit window opens July 1.",
                due: "5 days",
                framework: "SOC 2",
              },
              {
                tag: "Policy",
                tagColor: "text-blue-400",
                accentColor: "border-blue-500/50",
                title: "Sign off on AML policy v3.1",
                detail: "Compliance team has approved. Waiting for your signature.",
                due: "5 days",
                framework: "AML",
              },
              {
                tag: "Corridors",
                tagColor: "text-emerald-400",
                accentColor: "border-emerald-500/50",
                title: "Submit Travel Rule attestation for US–EU corridor",
                detail: "Required quarterly. Previous attestation expires Apr 30.",
                due: "12 days",
                framework: "FATF",
              },
            ].map(({ tag, tagColor, accentColor, title, detail, due, framework }) => (
              <div
                key={title}
                className={`flex items-start gap-3 pl-3 border-l-2 ${accentColor} py-1`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`text-[10px] font-semibold ${tagColor} uppercase tracking-wider`}
                    >
                      {tag}
                    </span>
                    <span className="text-[10px] px-1.5 py-px rounded bg-white/[0.04] text-slate-500 border border-white/[0.05]">
                      {framework}
                    </span>
                    <span className="text-[10px] text-slate-500 ml-auto">Due in {due}</span>
                  </div>
                  <p className="text-sm text-slate-200 font-medium leading-snug">{title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{detail}</p>
                </div>
                <button className="flex-shrink-0 mt-0.5 text-[11px] text-slate-500 border border-white/[0.08] rounded-lg px-2.5 py-1 hover:bg-white/[0.04] hover:text-slate-300">
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right status sidebar */}
        <div className="w-64 flex-shrink-0 flex flex-col bg-[#0b1120] overflow-hidden">
          {/* Health score — hero */}
          <div className="flex-shrink-0 px-5 py-5 border-b border-white/[0.06]">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">
              Compliance Health
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-5xl font-bold text-emerald-400 tabular-nums">84</span>
              <span className="text-lg text-emerald-500/60 font-light">%</span>
              <span className="text-[10px] text-emerald-500 ml-1 mb-0.5">↑ +2% this week</span>
            </div>
            {/* Segmented bar */}
            <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
                style={{ width: "84%" }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-[10px] text-slate-600">Target 90%</span>
              <span className="text-[10px] text-emerald-500/80">SOC 2 ready</span>
            </div>
          </div>

          {/* Metrics */}
          <div className="flex-shrink-0 px-5 py-4 border-b border-white/[0.06]">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Open Risks", value: "12", color: "text-amber-400" },
                { label: "Evidence Gaps", value: "7", color: "text-rose-400" },
                { label: "Corridors", value: "3/4", color: "text-violet-400" },
                { label: "Controls", value: "94%", color: "text-emerald-400" },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  className="rounded-lg bg-white/[0.03] border border-white/[0.05] px-3 py-2.5"
                >
                  <div className="text-[10px] text-slate-500 mb-1">{label}</div>
                  <div className={`text-xl font-bold tabular-nums ${color}`}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Corridors */}
          <div className="flex-shrink-0 px-5 py-4 border-b border-white/[0.06]">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">
              Corridors
            </div>
            <div className="space-y-3">
              {[
                {
                  name: "EU–Africa",
                  pct: 96,
                  color: "bg-emerald-500",
                  textColor: "text-emerald-400",
                },
                { name: "US–EU", pct: 71, color: "bg-amber-500", textColor: "text-amber-400" },
                {
                  name: "Africa–US",
                  pct: 88,
                  color: "bg-emerald-500",
                  textColor: "text-emerald-400",
                },
              ].map(({ name, pct, color, textColor }) => (
                <div key={name}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-slate-400">{name}</span>
                    <span className={`text-xs font-medium tabular-nums ${textColor}`}>{pct}%</span>
                  </div>
                  <div className="h-1 bg-white/[0.06] rounded-full">
                    <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ask Griot — refined */}
          <div className="flex-1 px-5 py-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <span className="text-sm leading-none">🦁</span>
                <span className="text-xs font-semibold text-violet-300">Ask the Vault</span>
              </div>
              <span className="text-[10px] text-violet-500/60 bg-violet-500/10 px-1.5 py-0.5 rounded">
                AI
              </span>
            </div>

            {/* Suggested prompts */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {["Path to 90%?", "MICA deadline?", "Top 3 gaps"].map((p) => (
                <button
                  key={p}
                  className="text-[10px] px-2 py-1 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-400 hover:bg-violet-500/20"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-1.5 mt-auto">
              <input
                className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none focus:border-violet-500/40"
                placeholder="Ask anything..."
                readOnly
              />
              <button className="px-2.5 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-xs flex-shrink-0">
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                  <path
                    d="M8 2L8 14M8 2L4 6M8 2L12 6"
                    stroke="white"
                    strokeWidth={2}
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
