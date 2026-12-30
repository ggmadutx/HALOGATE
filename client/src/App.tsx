import { useEffect, useMemo, useState } from "react";

type Decision = "ALL" | "ALLOW" | "DENY" | "STEP_UP_REQUIRED" | "LOOP_DETECTED_DENY";

interface Receipt {
  id: string;
  toolName?: string;
  tool_name?: string;
  decision: string;
  receiptHash?: string;
  receipt_hash?: string;
  executedAt?: string;
  executed_at?: string;
  sequenceSnapshot?: { requestedUsd?: number; amountSource?: string };
  sequence_snapshot?: { requestedUsd?: number; amountSource?: string };
  anchorType?: string;
  anchor_type?: string;
}

interface ConsoleState {
  orgProfileId: string;
  plan: string;
  planLabel: string;
  apiKey: string;
  publicKeyPem: string;
  issuerPublicKeyPem?: string;
  mcpUrl?: string;
  mcpUpstreamUrl: string;
  bitcoinAnchoringEnabled: boolean;
  anchoring?: {
    active: { label: string; description: string };
    bitcoin: { label: string; description: string };
  };
  monthlyGuardedCalls: number;
  monthlyLimit: number | null;
  issuedMandate?: { mandateId: string; expiresAt: string; actorEmail?: string };
  limits: {
    perActionMaxUsd: number;
    cumulativeWindowMaxUsd: number;
    maxCallsPerMinute: number;
    maxIdenticalCallStreak: number;
    stepUpWebhookUrl: string;
  };
  entitlements: {
    stepUpWebhook: boolean;
    auditExport: boolean;
    bitcoinAnchoring: boolean;
  };
}

const FILTERS: Decision[] = ["ALL", "ALLOW", "DENY", "STEP_UP_REQUIRED", "LOOP_DETECTED_DENY"];

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export default function App() {
  const [consoleState, setConsoleState] = useState<ConsoleState | null>(null);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [metrics, setMetrics] = useState({ totalGuardedCalls: 0, exposurePreventedUsd: 0, loopsKilled: 0 });
  const [anchor, setAnchor] = useState<{ type: string; batchId: string | null }>({ type: "RFC3161_TSA", batchId: null });
  const [filter, setFilter] = useState<Decision>("ALL");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [status, setStatus] = useState("Loading console…");
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState("");

  async function refresh() {
    const [dash, ledger] = await Promise.all([
      api<ConsoleState>("/api/v1/console"),
      api<{ receipts: Receipt[]; metrics: typeof metrics; anchor: typeof anchor }>("/api/v1/receipts"),
    ]);
    setConsoleState(dash);
    setReceipts(ledger.receipts || []);
    setMetrics(ledger.metrics);
    setAnchor(ledger.anchor);
    setStatus("");
  }

  useEffect(() => {
    (async () => {
      try {
        await fetch("/api/v1/console/bootstrap", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        await refresh();
      } catch (err) {
        setStatus(err instanceof Error ? err.message : "Failed to load console");
      }
    })();
  }, []);

  const visible = useMemo(
    () => receipts.filter((receipt) => filter === "ALL" || receipt.decision === filter),
    [receipts, filter],
  );

  const installSnippet = consoleState
    ? "npm install @halogate/guard"
    : "";

  const snippet = consoleState
    ? `import { HalogateGuard } from "@halogate/guard";
const guard = await HalogateGuard.quickStart({ apiKey: "${consoleState.apiKey}", ingestEndpointUrl: "${window.location.origin}/api/v1/receipts", limits: { perActionMaxUsd: ${consoleState.limits.perActionMaxUsd}, cumulativeWindowMaxUsd: ${consoleState.limits.cumulativeWindowMaxUsd}, maxCallsPerMinute: ${consoleState.limits.maxCallsPerMinute}, maxIdenticalCallStreak: ${consoleState.limits.maxIdenticalCallStreak} } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_1", amountUsd: 25 } });`
    : "";

  const mcpSnippet = consoleState
    ? `curl -sS ${window.location.origin}/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: ${consoleState.apiKey}" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"echo","arguments":{"message":"hello"}}}'`
    : "";

  async function copy(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
    setTimeout(() => setCopied(""), 1500);
  }

  async function saveSettings(closeModal = false) {
    if (!consoleState) return;
    await api("/api/v1/console/settings", {
      method: "PUT",
      body: JSON.stringify({
        limits: consoleState.limits,
        bitcoinAnchoringEnabled: consoleState.bitcoinAnchoringEnabled,
        mcpUpstreamUrl: consoleState.mcpUpstreamUrl,
      }),
    });
    if (closeModal) setSettingsOpen(false);
    await refresh();
  }

  async function checkout(plan: "pro" | "scale") {
    const result = await api<{ url?: string; simulated?: boolean }>("/api/v1/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ plan }),
    });
    if (result.url) window.location.href = result.url;
    else await refresh();
  }

  async function exportBundle() {
    const response = await fetch("/api/v1/receipts/export-bundle", { credentials: "include" });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setStatus(body.error || "Export requires Scale");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "halogate-audit-bundle.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function simulate() {
    setBusy("simulate");
    try {
      await api("/api/v1/console/simulate", { method: "POST", body: JSON.stringify({}) });
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Simulation failed");
    } finally {
      setBusy("");
    }
  }

  async function issueMandate() {
    setBusy("mandate");
    try {
      await api("/api/v1/console/mandate/issue", { method: "POST", body: JSON.stringify({}) });
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Mandate issue failed");
    } finally {
      setBusy("");
    }
  }

  async function rotateKeys() {
    setBusy("rotate");
    try {
      await api("/api/v1/console/keys/rotate", { method: "POST", body: JSON.stringify({}) });
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Key rotation failed");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0d10] text-[#e8eaed]">
      <header className="border-b border-white/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/halogate-logo.jpg" alt="Halogate" className="h-12 w-12 rounded-md object-cover" />
          <div>
            <div className="text-sm tracking-[0.22em] text-white/50">HALOGATE</div>
            <h1 className="text-xl font-medium">Runtime Circuit Breaker & Verifiable Receipts</h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-300">
            {consoleState?.planLabel || "Free"}
          </span>
          <button className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5" onClick={() => consoleState && copy("key", consoleState.apiKey)}>
            {copied === "key" ? "Copied" : "Copy Sidecar API Key"}
          </button>
          <a className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5" href="/api/v1/console/public-key.pem">
            Download Public Key PEM
          </a>
          <a className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5" href="/api/v1/console/issuer-public-key.pem">
            Download Issuer Key PEM
          </a>
          <button className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5" onClick={() => void issueMandate()} disabled={busy === "mandate"}>
            {busy === "mandate" ? "Issuing…" : "Issue Mandate"}
          </button>
          <a className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5" href="/blog">
            Blog
          </a>
          <a className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5" href="/insights">
            Insights
          </a>
          <button className="rounded-md bg-white text-black px-3 py-2 text-sm" onClick={() => setSettingsOpen(true)}>
            Settings / Billing
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6 space-y-6">
        {status && <div className="rounded-md border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">{status}</div>}

        <section className="grid gap-4 md:grid-cols-4">
          <Kpi label="Guarded Tool Calls" value={String(metrics.totalGuardedCalls)} />
          <Kpi
            label="Exposure Prevented ($)"
            value={`$${metrics.exposurePreventedUsd.toFixed(2)}`}
            accent={metrics.exposurePreventedUsd > 0 ? "amber" : "emerald"}
          />
          <Kpi label="Runaway Loops Killed" value={String(metrics.loopsKilled)} />
          <Kpi label="Timestamp Anchor Status" value={anchor.batchId ? `${anchor.type} ${anchor.batchId.slice(0, 10)}` : "RFC 3161 TSA pending"} />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-lg font-medium mb-4">Policy & Circuit Breaker</h2>
            {consoleState && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Max USD / Action" value={consoleState.limits.perActionMaxUsd} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, perActionMaxUsd: v } })} />
                <Field label="Max USD / 24h Window" value={consoleState.limits.cumulativeWindowMaxUsd} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, cumulativeWindowMaxUsd: v } })} />
                <Field label="Max Calls / Minute" value={consoleState.limits.maxCallsPerMinute} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, maxCallsPerMinute: v } })} />
                <Field label="Identical-Call Loop Threshold" value={consoleState.limits.maxIdenticalCallStreak} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, maxIdenticalCallStreak: v } })} />
                <label className="sm:col-span-2 text-sm text-white/60">
                  Step-Up Approval Webhook URL
                  <input
                    className="mt-1 w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-white"
                    value={consoleState.limits.stepUpWebhookUrl}
                    disabled={!consoleState.entitlements.stepUpWebhook}
                    onChange={(e) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, stepUpWebhookUrl: e.target.value } })}
                    placeholder={consoleState.entitlements.stepUpWebhook ? "https://hooks.example.com/halogate" : "Available on Pro and Scale"}
                  />
                </label>
                <label className="sm:col-span-2 text-sm text-white/60">
                  MCP upstream URL
                  <input
                    className="mt-1 w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-white"
                    value={consoleState.mcpUpstreamUrl}
                    onChange={(e) => setConsoleState({ ...consoleState, mcpUpstreamUrl: e.target.value })}
                    placeholder="https://mcp.example.com (optional; demo tools if empty)"
                  />
                </label>
                <label className="sm:col-span-2 rounded-md border border-white/10 px-3 py-3 text-sm">
                  <span className="flex items-center justify-between">
                    {consoleState.anchoring?.bitcoin.label || "Opt-In Interest / Beta (Queued)"}
                    <input
                      type="checkbox"
                      checked={consoleState.bitcoinAnchoringEnabled}
                      disabled={!consoleState.entitlements.bitcoinAnchoring}
                      onChange={(e) => setConsoleState({ ...consoleState, bitcoinAnchoringEnabled: e.target.checked })}
                    />
                  </span>
                  <span className="mt-2 block text-xs text-white/45">
                    {consoleState.anchoring?.active.label || "RFC 3161 TSA (active)"} is the live timestamp.
                    Bitcoin queues a Merkle payload and does not broadcast a mainnet TXID.
                    {!consoleState.entitlements.bitcoinAnchoring ? " Available on Scale." : ""}
                  </span>
                </label>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="rounded-md bg-white text-black px-3 py-2 text-sm" onClick={() => void saveSettings()}>Save policy</button>
              <button className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200" onClick={() => void simulate()} disabled={busy === "simulate"}>
                {busy === "simulate" ? "Simulating…" : "Test Circuit Breaker"}
              </button>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-medium">Install the guard SDK</h2>
              <button className="text-sm text-white/60" onClick={() => copy("install", installSnippet)}>{copied === "install" ? "Copied" : "Copy"}</button>
            </div>
            <pre className="overflow-auto rounded-md bg-black/40 p-4 text-xs leading-6 text-emerald-200 font-mono whitespace-pre-wrap">{installSnippet}</pre>
            <div className="mt-4 flex items-center justify-between mb-3">
              <h2 className="text-lg font-medium">5-line TypeScript snippet</h2>
              <button className="text-sm text-white/60" onClick={() => copy("snippet", snippet)}>{copied === "snippet" ? "Copied" : "Copy"}</button>
            </div>
            <pre className="overflow-auto rounded-md bg-black/40 p-4 text-xs leading-6 text-emerald-200 font-mono whitespace-pre-wrap">{snippet}</pre>
            <div className="mt-4 flex items-center justify-between">
              <h3 className="text-sm font-medium">Hosted MCP intercept</h3>
              <button className="text-sm text-white/60" onClick={() => copy("mcp", mcpSnippet)}>{copied === "mcp" ? "Copied" : "Copy"}</button>
            </div>
            <pre className="mt-2 overflow-auto rounded-md bg-black/40 p-4 text-xs leading-6 text-emerald-200 font-mono whitespace-pre-wrap">{mcpSnippet}</pre>
            <p className="mt-3 text-xs text-white/45">
              Install @halogate/guard from npm, then guard tool calls with the snippet. Point MCP clients at {window.location.origin}/mcp with the sidecar API key.
            </p>
            {consoleState?.issuedMandate && (
              <p className="mt-2 text-xs text-white/45">
                Active mandate {consoleState.issuedMandate.mandateId.slice(0, 12)}… expires {new Date(consoleState.issuedMandate.expiresAt).toLocaleString()}
              </p>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-medium">Live Receipt Ledger</h2>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((item) => (
                <button
                  key={item}
                  className={`rounded-full px-3 py-1 text-xs border ${filter === item ? "border-white bg-white text-black" : "border-white/15 text-white/70"}`}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
              <button className="rounded-md bg-emerald-400 text-black px-3 py-2 text-sm font-medium" onClick={() => void exportBundle()}>
                Export DORA / OCC / SOC 2 Audit Bundle
              </button>
            </div>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-white/50">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Tool</th>
                  <th className="py-2 pr-4">USD</th>
                  <th className="py-2 pr-4">Decision</th>
                  <th className="py-2 pr-4">Receipt hash</th>
                  <th className="py-2">Anchor</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((receipt) => {
                  const hash = receipt.receiptHash || receipt.receipt_hash || "";
                  const usd = receipt.sequenceSnapshot?.requestedUsd ?? receipt.sequence_snapshot?.requestedUsd ?? 0;
                  return (
                    <tr key={receipt.id} className="border-t border-white/10">
                      <td className="py-3 pr-4 text-white/70">{new Date(receipt.executedAt || receipt.executed_at || "").toLocaleString()}</td>
                      <td className="py-3 pr-4">{receipt.toolName || receipt.tool_name}</td>
                      <td className="py-3 pr-4">${Number(usd).toFixed(2)}</td>
                      <td className="py-3 pr-4">{receipt.decision}</td>
                      <td className="py-3 pr-4 font-mono text-xs">
                        {hash.slice(0, 12)}…
                        <button className="ml-2 text-white/50" onClick={() => copy(hash, hash)}>copy</button>
                      </td>
                      <td className="py-3">{(receipt.anchorType || receipt.anchor_type) === "BITCOIN_OP_RETURN" ? "Opt-In Interest / Beta (Queued)" : "RFC 3161 TSA"}</td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr>
                    <td className="py-8 text-white/40" colSpan={6}>No receipts yet. Click Test Circuit Breaker or guard a tool call to populate the ledger.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {settingsOpen && consoleState && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-white/10 bg-[#12151a] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Settings / Billing</h2>
              <button onClick={() => setSettingsOpen(false)}>Close</button>
            </div>
            <p className="text-sm text-white/60">
              {consoleState.monthlyGuardedCalls} / {consoleState.monthlyLimit ?? "unlimited"} guarded calls this month.
            </p>
            <label className="rounded-md border border-white/10 px-3 py-3 text-sm">
              <span className="flex items-center justify-between">
                {consoleState.anchoring?.bitcoin.label || "Opt-In Interest / Beta (Queued)"}
                <input
                  type="checkbox"
                  checked={consoleState.bitcoinAnchoringEnabled}
                  disabled={!consoleState.entitlements.bitcoinAnchoring}
                  onChange={(e) => setConsoleState({ ...consoleState, bitcoinAnchoringEnabled: e.target.checked })}
                />
              </span>
              <span className="mt-2 block text-xs text-white/45">
                {consoleState.anchoring?.active.label || "RFC 3161 TSA (active)"} is the live timestamp.
                Bitcoin queues a Merkle payload and does not broadcast a mainnet TXID.
              </span>
            </label>
            <div className="grid gap-2">
              <button className="rounded-md border border-white/15 px-3 py-2 text-left" onClick={() => void checkout("pro")}>Upgrade to Pro $99</button>
              <button className="rounded-md border border-white/15 px-3 py-2 text-left" onClick={() => void checkout("scale")}>Upgrade to Scale $399</button>
              <button className="rounded-md border border-white/15 px-3 py-2 text-left" onClick={() => void rotateKeys()} disabled={busy === "rotate"}>
                {busy === "rotate" ? "Rotating keys…" : "Rotate sidecar API key and Ed25519 keypair"}
              </button>
            </div>
            <button className="rounded-md bg-white text-black px-3 py-2 text-sm" onClick={() => void saveSettings(true)}>Save settings</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Kpi({ label, value, accent }: { label: string; value: string; accent?: "emerald" | "amber" }) {
  const color = accent === "amber" ? "text-amber-300" : accent === "emerald" ? "text-emerald-300" : "text-white";
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="text-xs uppercase tracking-wide text-white/45">{label}</div>
      <div className={`mt-2 text-2xl font-medium ${color}`}>{value}</div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="text-sm text-white/60">
      {label}
      <input
        type="number"
        className="mt-1 w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-white"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
