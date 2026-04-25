/* ── Halogate brand tokens ────────────────────────────
 * Emerald primary:  hsl(160 84% 39%) → #0a9b60 / bright #10b981 / glow #34d399
 * Indigo primary:   hsl(239 84% 67%) → #5b70f5 / dim rgba(91,112,245,...)
 * Cyan primary:     hsl(188 86% 53%) → #18c9e8 / dim rgba(24,201,232,...)
 * Obsidian bg:      hsl(240 10%  2%) → #050608
 * Obsidian surface: hsl(240 10%  3%) → #080a0f
 * Obsidian border:  hsl(240  5% 12%) → #1c1d21
 */

const CheckCircle = ({ done }: { done?: boolean }) => (
  <div
    style={done ? { boxShadow: "0 0 6px rgba(52,211,153,0.4)" } : undefined}
    className={`w-5 h-5 rounded-full flex-shrink-0 border-2 flex items-center justify-center mt-0.5 ${
      done ? "border-emerald-400/70 bg-emerald-500/10" : "border-white/[0.12] bg-transparent"
    }`}
  >
    {done && (
      <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3">
        <path
          d="M2 6l3 3 5-5"
          stroke="#34d399"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
  </div>
);

const FrameworkChip = ({ name, color }: { name: string; color?: string }) => {
  const c = color ?? "rgba(91,112,245,0.15)";
  const tc = color ? undefined : "#818cf8";
  const bc = color ? undefined : "rgba(91,112,245,0.25)";
  return (
    <span
      style={{
        fontFamily: "'SF Mono','Fira Code',monospace",
        background: c,
        color: tc,
        border: `1px solid ${bc}`,
      }}
      className="text-[9px] px-1.5 py-px rounded font-medium tracking-widest uppercase"
    >
      {name}
    </span>
  );
};

const GlowBar = ({ pct, glowColor }: { pct: number; glowColor: string }) => (
  <div className="flex-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.05)" }}>
    <div
      className="h-full rounded-full"
      style={{
        width: `${pct}%`,
        background: glowColor,
        boxShadow: `0 0 6px ${glowColor}`,
      }}
    />
  </div>
);

export function FocusFeedV3() {
  return (
    <div
      className="flex h-screen text-white font-sans overflow-hidden"
      style={{
        backgroundColor: "#050608",
        backgroundImage: "radial-gradient(rgba(91,112,245,0.04) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    >
      {/* ── Sidebar ── */}
      <aside
        className="w-52 flex-shrink-0 flex flex-col"
        style={{
          background: "linear-gradient(180deg, #090b14 0%, #060810 100%)",
          borderRight: "1px solid rgba(91,112,245,0.12)",
        }}
      >
        {/* Logo */}
        <div className="px-4 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, rgba(91,112,245,0.35) 0%, rgba(67,56,202,0.2) 100%)",
                border: "1px solid rgba(91,112,245,0.4)",
                boxShadow: "0 0 12px rgba(91,112,245,0.2), inset 0 1px 0 rgba(255,255,255,0.07)",
              }}
            >
              <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5">
                <path
                  d="M7 1L13 4.5V9.5L7 13L1 9.5V4.5L7 1Z"
                  stroke="rgba(165,180,252,0.9)"
                  strokeWidth={1.2}
                />
                <path
                  d="M7 1L7 13M1 4.5L13 9.5M13 4.5L1 9.5"
                  stroke="rgba(165,180,252,0.35)"
                  strokeWidth={0.8}
                />
              </svg>
            </div>
            <div>
              <span className="font-bold text-sm text-white" style={{ letterSpacing: "-0.02em" }}>
                Halogate
              </span>
              <div className="flex items-center gap-1 mt-px">
                <span
                  className="w-1 h-1 rounded-full bg-emerald-400"
                  style={{ boxShadow: "0 0 4px #10b981" }}
                />
                <span
                  className="text-[9px] text-emerald-400/70 tracking-widest uppercase"
                  style={{ fontFamily: "monospace" }}
                >
                  live
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-px">
          {[
            { label: "Dashboard", active: true, badge: null },
            { label: "Evidence Hub", badge: "5" },
            { label: "Risk & Controls", badge: "12" },
            { label: "Corridors", badge: null },
            { label: "Reports", badge: null },
            { label: "Settings", badge: null },
          ].map(({ label, active, badge }) => (
            <div
              key={label}
              className="flex items-center justify-between py-2 rounded-lg text-sm cursor-pointer"
              style={
                active
                  ? {
                      background:
                        "linear-gradient(90deg, rgba(91,112,245,0.18) 0%, rgba(91,112,245,0.04) 100%)",
                      borderLeft: "2px solid rgba(91,112,245,0.75)",
                      paddingLeft: "10px",
                      paddingRight: "12px",
                      boxShadow: "inset 0 0 12px rgba(91,112,245,0.06)",
                    }
                  : {
                      borderLeft: "2px solid transparent",
                      paddingLeft: "10px",
                      paddingRight: "12px",
                    }
              }
            >
              <span className={active ? "text-indigo-200 font-medium" : "text-slate-400"}>
                {label}
              </span>
              {badge && (
                <span
                  className="text-[9px] px-1.5 py-0.5 rounded-full font-bold tabular-nums"
                  style={{
                    background:
                      label === "Evidence Hub" ? "rgba(245,158,11,0.12)" : "rgba(251,113,133,0.12)",
                    color: label === "Evidence Hub" ? "#f59e0b" : "#fb7185",
                    border: `1px solid ${label === "Evidence Hub" ? "rgba(245,158,11,0.25)" : "rgba(251,113,133,0.25)"}`,
                  }}
                >
                  {badge}
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="p-3" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div
            className="flex items-center gap-2 p-2.5 rounded-lg cursor-pointer"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-emerald-300 flex-shrink-0"
              style={{
                background: "rgba(16,185,129,0.15)",
                border: "1px solid rgba(16,185,129,0.3)",
                boxShadow: "0 0 6px rgba(16,185,129,0.12)",
              }}
            >
              AC
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-300 font-medium truncate">Acme Corp</div>
              <div className="text-[10px] text-slate-500">Admin · Enterprise</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="flex-shrink-0 px-6 py-3.5 flex items-center justify-between"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-baseline gap-3">
            <h1
              className="text-base font-semibold text-white/95"
              style={{ letterSpacing: "-0.02em" }}
            >
              Good morning, Acme
            </h1>
            <span
              className="text-[10px] text-slate-600 tracking-widest uppercase"
              style={{ fontFamily: "monospace" }}
            >
              Apr 09 · 09:41 UTC
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Active framework chips — brand-coloured */}
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <span
                className="text-[9px] text-slate-600 uppercase tracking-widest font-medium"
                style={{ fontFamily: "monospace" }}
              >
                active
              </span>
              {[
                {
                  label: "SOC2",
                  bg: "rgba(91,112,245,0.12)",
                  color: "#a5b4fc",
                  border: "rgba(91,112,245,0.25)",
                },
                {
                  label: "MICA",
                  bg: "rgba(251,113,133,0.10)",
                  color: "#fb7185",
                  border: "rgba(251,113,133,0.2)",
                },
                {
                  label: "GDPR",
                  bg: "rgba(24,201,232,0.09)",
                  color: "#67e8f9",
                  border: "rgba(24,201,232,0.2)",
                },
              ].map(({ label, bg, color, border }) => (
                <span
                  key={label}
                  className="text-[9px] px-1.5 py-0.5 rounded font-medium tracking-widest uppercase"
                  style={{
                    fontFamily: "monospace",
                    background: bg,
                    color,
                    border: `1px solid ${border}`,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
            <button
              className="px-3 py-1.5 text-xs text-white rounded-lg font-medium"
              style={{
                background: "linear-gradient(135deg, #5b70f5 0%, #4338ca 100%)",
                boxShadow: "0 0 12px rgba(91,112,245,0.3), inset 0 1px 0 rgba(255,255,255,0.08)",
              }}
            >
              + New Task
            </button>
          </div>
        </div>

        {/* ── Griot morning brief strip ── */}
        <div
          className="flex-shrink-0 mx-6 my-3 rounded-xl overflow-hidden"
          style={{
            background:
              "linear-gradient(90deg, rgba(67,56,202,0.16) 0%, rgba(91,112,245,0.05) 60%, transparent 100%)",
            border: "1px solid rgba(91,112,245,0.2)",
            boxShadow: "0 0 20px rgba(91,112,245,0.07), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex-shrink-0 relative">
              <div
                className="absolute inset-0 rounded-full"
                style={{ background: "rgba(91,112,245,0.25)", filter: "blur(6px)" }}
              />
              <div
                className="relative w-8 h-8 rounded-full flex items-center justify-center text-base leading-none"
                style={{
                  background: "rgba(67,56,202,0.25)",
                  border: "1px solid rgba(91,112,245,0.4)",
                  boxShadow: "0 0 10px rgba(91,112,245,0.25)",
                }}
              >
                🦁
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span
                  className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest"
                  style={{ fontFamily: "monospace" }}
                >
                  GRIOT · MORNING BRIEF
                </span>
                <span
                  className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded"
                  style={{
                    fontFamily: "monospace",
                    background: "rgba(91,112,245,0.08)",
                    color: "rgba(165,180,252,0.5)",
                  }}
                >
                  <span
                    className="w-1 h-1 rounded-full"
                    style={{ background: "#5b70f5", boxShadow: "0 0 4px #5b70f5" }}
                  />
                  AI · RAG
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed truncate">
                FATF Travel Rule update (May 15) requires US–EU corridor data flow changes. MICA
                deadline in 47 days — 3 sub-tasks open. SOC 2 window opens July 1.
              </p>
            </div>
            <button className="flex-shrink-0 flex items-center gap-1.5 text-[11px] text-indigo-400 hover:text-indigo-300 pl-4">
              <span>Read more</span>
              <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                className="w-3 h-3"
              >
                <path d="M2 6h8M6 2l4 4-4 4" />
              </svg>
            </button>
          </div>
        </div>

        {/* ── Two-column content ── */}
        <div className="flex-1 flex overflow-hidden">
          {/* Feed — left */}
          <div
            className="flex-1 flex flex-col overflow-hidden"
            style={{ borderRight: "1px solid rgba(255,255,255,0.05)" }}
          >
            <div
              className="flex items-center justify-between px-6 py-2.5"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-[9px] font-semibold text-slate-500 uppercase tracking-widest"
                  style={{ fontFamily: "monospace" }}
                >
                  Priority Queue
                </span>
                <span
                  className="text-[9px] px-2 py-0.5 rounded-full font-bold"
                  style={{
                    background: "rgba(245,158,11,0.10)",
                    color: "#f59e0b",
                    border: "1px solid rgba(245,158,11,0.2)",
                    fontFamily: "monospace",
                  }}
                >
                  3 ACTIVE
                </span>
              </div>
              <button className="text-[11px] text-slate-600 hover:text-slate-400 flex items-center gap-1">
                Sort by due date
                <svg viewBox="0 0 10 10" fill="currentColor" className="w-2 h-2">
                  <path d="M5 7L1 3h8L5 7z" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-auto px-6 py-4 space-y-2.5">
              {/* Urgent card */}
              <div
                className="group flex items-start gap-3 p-4 rounded-xl cursor-pointer"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(251,113,133,0.07) 0%, rgba(251,113,133,0.02) 100%)",
                  border: "1px solid rgba(251,113,133,0.2)",
                  boxShadow: "0 0 14px rgba(251,113,133,0.05)",
                }}
              >
                <CheckCircle />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className="text-[9px] font-bold text-rose-400 uppercase tracking-widest"
                      style={{ fontFamily: "monospace" }}
                    >
                      URGENT
                    </span>
                    <FrameworkChip name="MICA" color="rgba(251,113,133,0.12)" />
                    <span
                      className="text-[9px] text-rose-400/60 ml-auto flex-shrink-0"
                      style={{ fontFamily: "monospace" }}
                    >
                      T–2D
                    </span>
                  </div>
                  <p
                    className="text-sm font-semibold text-white/95 leading-snug"
                    style={{ letterSpacing: "-0.01em" }}
                  >
                    Complete MICA risk assessment — 47 days to regulatory deadline
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    3 sub-tasks open · AML report needs review first
                  </p>
                  <div className="flex gap-2 mt-3">
                    <button
                      className="px-3 py-1.5 text-[11px] rounded-lg text-white font-medium"
                      style={{
                        background: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
                        boxShadow: "0 0 10px rgba(225,29,72,0.28)",
                      }}
                    >
                      Open Assessment
                    </button>
                    <button
                      className="px-3 py-1.5 text-[11px] rounded-lg font-medium"
                      style={{
                        background: "rgba(91,112,245,0.08)",
                        border: "1px solid rgba(91,112,245,0.2)",
                        color: "#a5b4fc",
                      }}
                    >
                      Ask Griot
                    </button>
                  </div>
                </div>
              </div>

              {/* Standard tasks */}
              {[
                {
                  tag: "EVIDENCE",
                  tagColor: "#f59e0b",
                  cardBg:
                    "linear-gradient(90deg, rgba(245,158,11,0.06) 0%, rgba(245,158,11,0.01) 100%)",
                  cardBorder: "rgba(245,158,11,0.14)",
                  framework: "SOC2",
                  chipBg: "rgba(91,112,245,0.12)",
                  title: "Upload Q1 evidence pack for SOC 2 audit window",
                  detail: "5 documents pending · Audit window opens July 1",
                  due: "T–5D",
                  done: false,
                },
                {
                  tag: "POLICY",
                  tagColor: "#67e8f9",
                  cardBg:
                    "linear-gradient(90deg, rgba(24,201,232,0.05) 0%, rgba(24,201,232,0.01) 100%)",
                  cardBorder: "rgba(24,201,232,0.14)",
                  framework: "AML",
                  chipBg: "rgba(24,201,232,0.10)",
                  title: "Sign off on AML policy v3.1",
                  detail: "Compliance team approved · Awaiting signature",
                  due: "T–5D",
                  done: false,
                },
                {
                  tag: "CORRIDORS",
                  tagColor: "#34d399",
                  cardBg:
                    "linear-gradient(90deg, rgba(16,185,129,0.05) 0%, rgba(16,185,129,0.01) 100%)",
                  cardBorder: "rgba(16,185,129,0.14)",
                  framework: "FATF",
                  chipBg: "rgba(16,185,129,0.10)",
                  title: "Submit Travel Rule attestation — US–EU corridor",
                  detail: "Required quarterly · Expires Apr 30",
                  due: "T–12D",
                  done: false,
                },
                {
                  tag: "POLICY",
                  tagColor: "#64748b",
                  cardBg: "rgba(255,255,255,0.015)",
                  cardBorder: "rgba(255,255,255,0.06)",
                  framework: "GDPR",
                  chipBg: "rgba(100,116,139,0.10)",
                  title: "Review GDPR article 30 processing records",
                  detail: "Annual review · Last updated Mar 2025",
                  due: "T–18D",
                  done: true,
                },
              ].map(
                ({
                  tag,
                  tagColor,
                  cardBg,
                  cardBorder,
                  framework,
                  chipBg,
                  title,
                  detail,
                  due,
                  done,
                }) => (
                  <div
                    key={title}
                    className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer ${done ? "opacity-35" : ""}`}
                    style={{
                      background: cardBg,
                      border: `1px solid ${cardBorder}`,
                    }}
                  >
                    <CheckCircle done={done} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="text-[9px] font-bold uppercase tracking-widest"
                          style={{ color: tagColor, fontFamily: "monospace" }}
                        >
                          {tag}
                        </span>
                        <FrameworkChip name={framework} color={chipBg} />
                        <span
                          className="text-[9px] ml-auto flex-shrink-0"
                          style={{
                            color: done ? "#475569" : tagColor,
                            opacity: 0.65,
                            fontFamily: "monospace",
                          }}
                        >
                          {due}
                        </span>
                      </div>
                      <p
                        className={`text-sm leading-snug ${done ? "line-through text-slate-500" : "text-slate-200 font-medium"}`}
                        style={{ letterSpacing: "-0.01em" }}
                      >
                        {title}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{detail}</p>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <div
            className="w-60 flex-shrink-0 flex flex-col"
            style={{ background: "linear-gradient(180deg, #090b14 0%, #070810 100%)" }}
          >
            {/* Health score */}
            <div
              className="flex-shrink-0 px-5 pt-5 pb-4"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <span
                className="text-[9px] text-slate-600 uppercase tracking-widest"
                style={{ fontFamily: "monospace" }}
              >
                Compliance Score
              </span>
              <div className="flex items-center gap-4 mt-3">
                {/* Arc ring — emerald→cyan gradient (brand) */}
                <div className="relative w-[68px] h-[68px] flex-shrink-0">
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{ background: "rgba(10,155,96,0.1)", filter: "blur(8px)" }}
                  />
                  <svg viewBox="0 0 68 68" className="w-full h-full -rotate-90">
                    <circle
                      cx={34}
                      cy={34}
                      r={28}
                      fill="none"
                      stroke="rgba(255,255,255,0.04)"
                      strokeWidth={6}
                    />
                    <circle
                      cx={34}
                      cy={34}
                      r={28}
                      fill="none"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 28 * 0.84} ${2 * Math.PI * 28}`}
                      style={{
                        stroke: "url(#brandHealthGrad)",
                        filter: "drop-shadow(0 0 4px rgba(16,185,129,0.5))",
                      }}
                    />
                    <defs>
                      <linearGradient id="brandHealthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#18c9e8" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className="text-xl font-bold text-emerald-400 tabular-nums leading-none"
                      style={{
                        fontFamily: "'SF Mono',monospace",
                        textShadow: "0 0 10px rgba(16,185,129,0.4)",
                      }}
                    >
                      84
                    </span>
                    <span className="text-[9px] text-emerald-500/60 leading-none mt-0.5">%</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div
                    className="text-[10px] text-emerald-400 flex items-center gap-1"
                    style={{ textShadow: "0 0 8px rgba(16,185,129,0.3)" }}
                  >
                    ↑ +2% this week
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Target:{" "}
                    <span className="text-slate-400" style={{ fontFamily: "monospace" }}>
                      90%
                    </span>
                  </div>
                  <span
                    className="text-[9px] px-1.5 py-0.5 rounded font-medium tracking-widest uppercase inline-block"
                    style={{
                      fontFamily: "monospace",
                      background: "rgba(16,185,129,0.10)",
                      color: "#10b981",
                      border: "1px solid rgba(16,185,129,0.22)",
                    }}
                  >
                    SOC 2 ready
                  </span>
                </div>
              </div>

              {/* Metric tiles */}
              <div className="mt-4 grid grid-cols-2 gap-1.5">
                {[
                  {
                    label: "Open Risks",
                    value: "12",
                    color: "#f59e0b",
                    glow: "rgba(245,158,11,0.15)",
                  },
                  {
                    label: "Evidence Gaps",
                    value: "7",
                    color: "#fb7185",
                    glow: "rgba(251,113,133,0.15)",
                  },
                  {
                    label: "Corridors",
                    value: "3/4",
                    color: "#a5b4fc",
                    glow: "rgba(91,112,245,0.15)",
                  },
                  {
                    label: "Controls",
                    value: "94%",
                    color: "#34d399",
                    glow: "rgba(16,185,129,0.15)",
                  },
                ].map(({ label, value, color, glow }) => (
                  <div
                    key={label}
                    className="rounded-lg px-2.5 py-2"
                    style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${glow}` }}
                  >
                    <div
                      className="text-[9px] text-slate-600 mb-1 uppercase tracking-wide"
                      style={{ fontFamily: "monospace" }}
                    >
                      {label}
                    </div>
                    <div
                      className="text-lg font-bold tabular-nums leading-none"
                      style={{
                        color,
                        fontFamily: "'SF Mono',monospace",
                        textShadow: `0 0 8px ${glow}`,
                      }}
                    >
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Corridors */}
            <div
              className="flex-shrink-0 px-5 py-4"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <span
                className="text-[9px] text-slate-600 uppercase tracking-widest"
                style={{ fontFamily: "monospace" }}
              >
                Corridor Health
              </span>
              <div className="mt-3 space-y-3">
                {[
                  { name: "EU–Africa", pct: 96, glow: "#10b981", tc: "#34d399" },
                  { name: "US–EU", pct: 71, glow: "#f59e0b", tc: "#fbbf24" },
                  { name: "Africa–US", pct: 88, glow: "#18c9e8", tc: "#67e8f9" },
                ].map(({ name, pct, glow, tc }) => (
                  <div key={name} className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 w-[72px] flex-shrink-0">
                      {name}
                    </span>
                    <GlowBar pct={pct} glowColor={glow} />
                    <span
                      className="text-[10px] font-bold tabular-nums w-8 text-right flex-shrink-0"
                      style={{ color: tc, fontFamily: "monospace" }}
                    >
                      {pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ask Griot chat */}
            <div className="flex-1 flex flex-col px-5 py-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm leading-none">🦁</span>
                  <span
                    className="text-xs font-semibold text-indigo-300"
                    style={{ letterSpacing: "-0.01em" }}
                  >
                    Ask the Vault
                  </span>
                </div>
                <span
                  className="text-[9px] px-1.5 py-0.5 rounded font-medium tracking-widest uppercase"
                  style={{
                    fontFamily: "monospace",
                    background: "rgba(91,112,245,0.10)",
                    color: "rgba(91,112,245,0.6)",
                    border: "1px solid rgba(91,112,245,0.15)",
                  }}
                >
                  RAG
                </span>
              </div>

              {/* Chat window */}
              <div
                className="flex-1 rounded-xl p-3 mb-3 flex flex-col gap-3 overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.018)",
                  border: "1px solid rgba(91,112,245,0.1)",
                }}
              >
                {[
                  {
                    from: "griot",
                    text: "Your fastest path to 90% is closing the 7 evidence gaps. I can generate an upload checklist.",
                  },
                  { from: "user", text: "What's the MICA deadline status?" },
                  {
                    from: "griot",
                    text: "MICA due in 47 days (Jun 8). 3 sub-tasks remain — AML report prioritised first.",
                  },
                ].map(({ from, text }, i) =>
                  from === "griot" ? (
                    <div key={i} className="flex gap-2">
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px]"
                        style={{
                          background: "rgba(67,56,202,0.2)",
                          border: "1px solid rgba(91,112,245,0.3)",
                          boxShadow: "0 0 6px rgba(91,112,245,0.18)",
                        }}
                      >
                        🦁
                      </div>
                      <div
                        className="text-[11px] text-slate-300 leading-relaxed rounded-lg rounded-tl-none px-2.5 py-2"
                        style={{
                          background: "rgba(91,112,245,0.06)",
                          border: "1px solid rgba(91,112,245,0.1)",
                        }}
                      >
                        {text}
                      </div>
                    </div>
                  ) : (
                    <div key={i} className="flex gap-2 justify-end">
                      <div
                        className="text-[11px] text-slate-300 leading-relaxed rounded-lg rounded-tr-none px-2.5 py-2"
                        style={{
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.07)",
                        }}
                      >
                        {text}
                      </div>
                    </div>
                  ),
                )}
              </div>

              {/* Input */}
              <div
                className="flex gap-1.5 rounded-lg overflow-hidden"
                style={{
                  border: "1px solid rgba(91,112,245,0.2)",
                  boxShadow: "0 0 10px rgba(91,112,245,0.07)",
                }}
              >
                <input
                  className="flex-1 bg-transparent px-3 py-2 text-xs text-slate-300 placeholder-slate-700 outline-none"
                  style={{ fontFamily: "monospace" }}
                  placeholder="Ask anything..."
                  readOnly
                />
                <button
                  className="px-3 py-2 flex-shrink-0 flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, #5b70f5 0%, #4338ca 100%)",
                    boxShadow: "0 0 8px rgba(91,112,245,0.3)",
                  }}
                >
                  <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5">
                    <path
                      d="M7 11V3M7 3L3.5 6.5M7 3L10.5 6.5"
                      stroke="white"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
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
