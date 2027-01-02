import { useEffect, useMemo, useState } from "react";
import { SiteFooter, SiteHeader } from "./SiteChrome";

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
  merkleBatchId?: string | null;
  merkle_batch_id?: string | null;
  anchorLabel?: string;
  anchorType?: string;
  anchor_type?: string;
}

function receiptAnchorLabel(receipt: Receipt): string {
  if (receipt.anchorLabel) return receipt.anchorLabel;
  if ((receipt.anchorType || receipt.anchor_type) === "BITCOIN_OP_RETURN") {
    return "Opt-In Interest / Beta (Queued)";
  }
  return receipt.merkleBatchId || receipt.merkle_batch_id ? "RFC 3161 TSA" : "RFC 3161 pending";
}

interface HumanHold {
  id: string;
  toolName: string;
  requestedUsd: number;
  decisionReason: string;
  status: string;
  createdAt: string;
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
  killSwitchEnabled: boolean;
  observeModeEnabled: boolean;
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
  checkout?: {
    available: boolean;
    simulated: boolean;
    reason?: string;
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

function maskSecret(value: string) {
  if (!value) return "••••••••";
  if (value.length <= 10) return "••••••••";
  return `${value.slice(0, 6)}••••${value.slice(-4)}`;
}

export default function Console() {
  const [consoleState, setConsoleState] = useState<ConsoleState | null>(null);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [holds, setHolds] = useState<HumanHold[]>([]);
  const [metrics, setMetrics] = useState({ totalGuardedCalls: 0, exposurePreventedUsd: 0, loopsKilled: 0 });
  const [anchor, setAnchor] = useState<{ type: string; batchId: string | null }>({ type: "RFC3161_TSA", batchId: null });
  const [filter, setFilter] = useState<Decision>("ALL");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [keysRevealed, setKeysRevealed] = useState(false);
  const [status, setStatus] = useState("Loading console…");
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState("");
  const [signedOut, setSignedOut] = useState(false);
  const [recoverKey, setRecoverKey] = useState("");

  useEffect(() => {
    document.title = "Halogate Console";
    document.documentElement.classList.remove("dark");
    document.documentElement.classList.add("paper");
  }, []);

  async function refresh() {
    const [dash, ledger, holdPayload] = await Promise.all([
      api<ConsoleState>("/api/v1/console"),
      api<{ receipts: Receipt[]; metrics: typeof metrics; anchor: typeof anchor }>("/api/v1/receipts"),
      api<{ holds: HumanHold[] }>("/api/v1/console/holds"),
    ]);
    setConsoleState(dash);
    setSignedOut(false);
    setReceipts(ledger.receipts || []);
    setHolds(holdPayload.holds || []);
    setMetrics(ledger.metrics);
    setAnchor(ledger.anchor);
    setStatus("");
  }

  async function refreshLedger() {
    setBusy("refresh");
    try {
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not refresh the ledger");
    } finally {
      setBusy("");
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const session = await fetch("/api/v1/console", { credentials: "include" });
        if (session.status === 401) {
          setSignedOut(true);
          setStatus("");
          return;
        }
        if (!session.ok) {
          const body = await session.json().catch(() => ({}));
          throw new Error(body.error || `Request failed (${session.status})`);
        }
        await refresh();
        const params = new URLSearchParams(window.location.search);
        if (params.get("upgraded") === "1") {
          setStatus("Payment received. The workspace plan updates when Stripe confirms the subscription.");
        } else if (params.get("billing") === "cancel") {
          setStatus("Checkout canceled. The workspace plan is unchanged.");
        }
      } catch (err) {
        setStatus(err instanceof Error ? err.message : "Failed to load console");
      }
    })();
  }, []);

  async function startWorkspace() {
    setBusy("start");
    try {
      await api("/api/v1/console/bootstrap", { method: "POST", body: JSON.stringify({}) });
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Could not start a workspace");
    } finally {
      setBusy("");
    }
  }

  async function recoverWorkspace(event: { preventDefault: () => void }) {
    event.preventDefault();
    setBusy("recover");
    try {
      await api("/api/v1/console/recover", {
        method: "POST",
        body: JSON.stringify({ apiKey: recoverKey.trim() }),
      });
      setRecoverKey("");
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Workspace recovery failed");
    } finally {
      setBusy("");
    }
  }

  const visible = useMemo(
    () => receipts.filter((receipt) => filter === "ALL" || receipt.decision === filter),
    [receipts, filter],
  );

  const visibleKey = consoleState
    ? keysRevealed
      ? consoleState.apiKey
      : maskSecret(consoleState.apiKey)
    : "";

  const installSnippet = consoleState ? "npm install @halogate/guard" : "";

  const snippet = consoleState
    ? `import { HalogateGuard } from "@halogate/guard";
const guard = await HalogateGuard.quickStart({ apiKey: "${visibleKey}", ingestEndpointUrl: "${window.location.origin}/api/v1/receipts", limits: { perActionMaxUsd: ${consoleState.limits.perActionMaxUsd}, cumulativeWindowMaxUsd: ${consoleState.limits.cumulativeWindowMaxUsd}, maxCallsPerMinute: ${consoleState.limits.maxCallsPerMinute}, maxIdenticalCallStreak: ${consoleState.limits.maxIdenticalCallStreak} } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_allow_25", amountUsd: 25 } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_deny_400", amountUsd: 400 } });`
    : "";

  const copySnippet = consoleState
    ? `import { HalogateGuard } from "@halogate/guard";
const guard = await HalogateGuard.quickStart({ apiKey: "${consoleState.apiKey}", ingestEndpointUrl: "${window.location.origin}/api/v1/receipts", limits: { perActionMaxUsd: ${consoleState.limits.perActionMaxUsd}, cumulativeWindowMaxUsd: ${consoleState.limits.cumulativeWindowMaxUsd}, maxCallsPerMinute: ${consoleState.limits.maxCallsPerMinute}, maxIdenticalCallStreak: ${consoleState.limits.maxIdenticalCallStreak} } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_allow_25", amountUsd: 25 } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_deny_400", amountUsd: 400 } });`
    : "";

  const mcpSnippet = consoleState
    ? `curl -sS ${window.location.origin}/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: ${visibleKey}" \\
  -H "idempotency-key: allow-25" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_allow_25","amountUsd":25}}}'

curl -sS ${window.location.origin}/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: ${visibleKey}" \\
  -H "idempotency-key: deny-400" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_deny_400","amountUsd":400}}}'`
    : "";

  const copyMcpSnippet = consoleState
    ? `curl -sS ${window.location.origin}/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: ${consoleState.apiKey}" \\
  -H "idempotency-key: allow-25" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_allow_25","amountUsd":25}}}'

curl -sS ${window.location.origin}/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: ${consoleState.apiKey}" \\
  -H "idempotency-key: deny-400" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_deny_400","amountUsd":400}}}'`
    : "";

  const hasAllow = receipts.some((receipt) => receipt.decision === "ALLOW");
  const hasDeny = receipts.some((receipt) => receipt.decision === "DENY" || receipt.decision === "LOOP_DETECTED_DENY");
  const liveMcpReady = Boolean(consoleState?.mcpUpstreamUrl?.trim());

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
        killSwitchEnabled: consoleState.killSwitchEnabled,
        observeModeEnabled: consoleState.observeModeEnabled,
        mcpUpstreamUrl: consoleState.mcpUpstreamUrl,
      }),
    });
    if (closeModal) setSettingsOpen(false);
    await refresh();
  }

  async function checkout(plan: "pro" | "scale") {
    setBusy("checkout");
    try {
      const result = await api<{ url?: string; simulated?: boolean }>("/api/v1/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ plan }),
      });
      if (result.url) {
        window.location.href = result.url;
        return;
      }
      await refresh();
      setStatus(result.simulated ? `Local checkout simulated the ${plan} upgrade.` : `Workspace is now on ${plan}.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy("");
    }
  }

  async function openBillingPortal() {
    setBusy("portal");
    try {
      const result = await api<{ url?: string }>("/api/v1/billing/portal", {
        method: "POST",
        body: JSON.stringify({}),
      });
      if (result.url) window.location.href = result.url;
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Billing portal failed");
    } finally {
      setBusy("");
    }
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

  async function answerHold(id: string, answer: "approve" | "deny") {
    setBusy(`hold-${id}`);
    try {
      await api(`/api/v1/console/holds/${id}/${answer}`, { method: "POST", body: JSON.stringify({}) });
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Hold answer failed");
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
      setKeysRevealed(false);
      await refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Key rotation failed");
    } finally {
      setBusy("");
    }
  }

  if (signedOut && !consoleState) {
    return (
      <div className="console">
        <SiteHeader />
        <main className="console-main">
          {status && <div className="console-status">{status}</div>}
          <section className="console-access">
            <p className="console-kicker">Workspace</p>
            <h1>Start or recover a workspace</h1>
            <p className="console-help">
              Start a Free workspace without a sales call. Save the API key. Sessions last 7 days. Then issue the mandate, run a $25 ALLOW and a $400 DENY, and refresh the ledger.
            </p>
            <div className="console-actions">
              <button className="console-ink" type="button" onClick={() => void startWorkspace()} disabled={busy === "start"}>
                {busy === "start" ? "Starting…" : "Start workspace"}
              </button>
            </div>
            <form className="console-access-form" onSubmit={(event) => void recoverWorkspace(event)}>
              <label htmlFor="recover-api-key">Workspace API key</label>
              <input
                id="recover-api-key"
                value={recoverKey}
                onChange={(event) => setRecoverKey(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <button className="console-ink" type="submit" disabled={busy === "recover" || !recoverKey.trim()}>
                {busy === "recover" ? "Recovering…" : "Recover workspace"}
              </button>
            </form>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="console">
      <SiteHeader
        consoleMode
        planLabel={consoleState?.planLabel}
        onSettings={() => setSettingsOpen(true)}
      />

      <main className="console-main">
        {status && <div className="console-status">{status}</div>}

        <section className="console-head">
          <div>
            <p className="console-kicker">Workspace</p>
            <h1>Run the breaker, then keep the receipt.</h1>
          </div>
          <div className="console-actions">
            <button className="console-ink" type="button" onClick={() => void simulate()} disabled={busy === "simulate"}>
              {busy === "simulate" ? "Running breaker…" : "Test circuit breaker"}
            </button>
            <button type="button" onClick={() => void issueMandate()} disabled={busy === "mandate"}>
              {busy === "mandate" ? "Issuing…" : "Issue mandate"}
            </button>
          </div>
        </section>

        <section className="console-path">
          <h2>Run the $25 ALLOW and $400 DENY check</h2>
          <ol>
            <li>Issue a money mandate.</li>
            <li>Copy the SDK snippet or the MCP intercept below.</li>
            <li>For a live MCP refund, save the refund-bot upstream URL in Policy first. Without that URL, Halogate decides and receipts the call and does not execute the refund.</li>
            <li>Run the $25 call and the $400 call. Use different invoice IDs.</li>
            <li>Refresh the ledger and confirm one ALLOW receipt and one DENY receipt.</li>
          </ol>
          <div className="console-copyrow">
            <h3>TypeScript two-call check</h3>
            <button type="button" onClick={() => copy("path-snippet", copySnippet)}>{copied === "path-snippet" ? "Copied" : "Copy"}</button>
          </div>
          <pre>{snippet}</pre>
          <div className="console-copyrow">
            <h3>MCP two-call check</h3>
            <button type="button" onClick={() => copy("path-mcp", copyMcpSnippet)}>{copied === "path-mcp" ? "Copied" : "Copy"}</button>
          </div>
          <pre>{mcpSnippet}</pre>
          <p className="console-help">
            {liveMcpReady
              ? "MCP upstream URL is saved. An ALLOW can execute against that refund bot."
              : "MCP upstream URL is empty. A $25 ALLOW is recorded and is not a live refund."}
          </p>
          <p className="console-help">
            {hasAllow && hasDeny
              ? "The ledger has an ALLOW receipt and a DENY receipt."
              : "Refresh after the two calls. The ledger still needs both an ALLOW receipt and a DENY receipt."}
          </p>
          <div className="console-actions console-actions-gap-sm">
            <button type="button" onClick={() => void refreshLedger()} disabled={busy === "refresh"}>
              {busy === "refresh" ? "Refreshing…" : "Refresh ledger"}
            </button>
          </div>
          <p className="console-help">
            Free is enough for this first intercept. Keys stay masked until you reveal them further down. Full path: <a href="/docs/partner">/docs/partner</a>.
          </p>
        </section>

        <section className="console-ledger">
          <div className="console-copyrow">
            <h2>Receipt ledger</h2>
            <div className="console-actions">
              {FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={filter === item ? "console-filter-on" : undefined}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
              {consoleState?.entitlements.auditExport ? (
                <button type="button" onClick={() => void exportBundle()}>Download audit bundle</button>
              ) : (
                <span className="console-help">Audit bundle export is available on Scale.</span>
              )}
            </div>
          </div>
          <div className="console-ledger-scroll">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Tool</th>
                  <th>USD</th>
                  <th>Decision</th>
                  <th>Receipt hash</th>
                  <th>Anchor</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((receipt) => {
                  const hash = receipt.receiptHash || receipt.receipt_hash || "";
                  const usd = receipt.sequenceSnapshot?.requestedUsd ?? receipt.sequence_snapshot?.requestedUsd ?? 0;
                  return (
                    <tr key={receipt.id}>
                      <td>{new Date(receipt.executedAt || receipt.executed_at || "").toLocaleString()}</td>
                      <td>{receipt.toolName || receipt.tool_name}</td>
                      <td className="mono">${Number(usd).toFixed(2)}</td>
                      <td>{receipt.decision}</td>
                      <td className="mono">
                        {hash.slice(0, 12)}…
                        <button type="button" onClick={() => copy(hash, hash)}>copy</button>
                      </td>
                      <td>{receiptAnchorLabel(receipt)}</td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={6}>No receipts yet. Run the $25 ALLOW and $400 DENY check, then refresh the ledger.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="console-kpis">
          <Kpi label="Guarded tool calls" value={String(metrics.totalGuardedCalls)} />
          <Kpi label="Exposure prevented" value={`$${metrics.exposurePreventedUsd.toFixed(2)}`} />
          <Kpi label="Loops stopped" value={String(metrics.loopsKilled)} />
          <Kpi label="Timestamp anchor" value={anchor.batchId ? `${anchor.type}` : "RFC 3161 pending"} />
        </section>

        <section className="console-holds">
          <h2>Human holds</h2>
          <p className="console-help">
            A step-up waits here. Approve it, then retry the same call. Deny keeps that call blocked.
          </p>
          {holds.filter((hold) => hold.status === "pending").length === 0 ? (
            <p className="console-help">No calls waiting for a person.</p>
          ) : (
            <ul className="console-hold-list">
              {holds
                .filter((hold) => hold.status === "pending")
                .map((hold) => (
                  <li key={hold.id} className="console-hold">
                    <div>
                      <strong>{hold.toolName}</strong>
                      <span>
                        ${Number(hold.requestedUsd).toFixed(2)} · {hold.decisionReason}
                      </span>
                    </div>
                    <div className="console-actions">
                      <button type="button" onClick={() => void answerHold(hold.id, "approve")} disabled={busy === `hold-${hold.id}`}>
                        Approve
                      </button>
                      <button type="button" onClick={() => void answerHold(hold.id, "deny")} disabled={busy === `hold-${hold.id}`}>
                        Deny
                      </button>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="console-grid">
          <div className="console-panel">
            <h2>Policy</h2>
            {consoleState && (
              <div className="console-fields">
                <Field label="Max USD / action" value={consoleState.limits.perActionMaxUsd} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, perActionMaxUsd: v } })} />
                <Field label="Max USD / 24h window" value={consoleState.limits.cumulativeWindowMaxUsd} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, cumulativeWindowMaxUsd: v } })} />
                <Field label="Max calls / minute" value={consoleState.limits.maxCallsPerMinute} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, maxCallsPerMinute: v } })} />
                <Field label="Identical-call loop threshold" value={consoleState.limits.maxIdenticalCallStreak} onChange={(v) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, maxIdenticalCallStreak: v } })} />
                <label className="console-span">
                  Step-up approval webhook URL
                  <input
                    value={consoleState.limits.stepUpWebhookUrl}
                    disabled={!consoleState.entitlements.stepUpWebhook}
                    onChange={(e) => setConsoleState({ ...consoleState, limits: { ...consoleState.limits, stepUpWebhookUrl: e.target.value } })}
                    placeholder={consoleState.entitlements.stepUpWebhook ? "https://hooks.example.com/halogate" : "Available on Pro and Scale"}
                  />
                </label>
                <label className="console-span">
                  MCP upstream URL
                  <input
                    value={consoleState.mcpUpstreamUrl}
                    onChange={(e) => setConsoleState({ ...consoleState, mcpUpstreamUrl: e.target.value })}
                    placeholder="https://mcp.example.com (optional; demo tools if empty)"
                  />
                </label>
                <label className="console-check">
                  <span className="console-row">
                    Kill switch
                    <input
                      type="checkbox"
                      checked={Boolean(consoleState.killSwitchEnabled)}
                      onChange={(e) => setConsoleState({ ...consoleState, killSwitchEnabled: e.target.checked })}
                    />
                  </span>
                  <span className="console-help">
                    When the kill switch is on, every guarded tool call is denied and receipted.
                  </span>
                </label>
                <label className="console-check">
                  <span className="console-row">
                    Observe mode
                    <input
                      type="checkbox"
                      checked={Boolean(consoleState.observeModeEnabled)}
                      onChange={(e) => setConsoleState({ ...consoleState, observeModeEnabled: e.target.checked })}
                    />
                  </span>
                  <span className="console-help">
                    Observe mode still writes the would-be decision and receipt, and it does not block the tool. The kill switch still enforces.
                  </span>
                </label>
                <label className="console-check">
                  <span className="console-row">
                    {consoleState.anchoring?.bitcoin.label || "Opt-In Interest / Beta (Queued)"}
                    <input
                      type="checkbox"
                      checked={consoleState.bitcoinAnchoringEnabled}
                      disabled={!consoleState.entitlements.bitcoinAnchoring}
                      onChange={(e) => setConsoleState({ ...consoleState, bitcoinAnchoringEnabled: e.target.checked })}
                    />
                  </span>
                  <span className="console-help">
                    {consoleState.anchoring?.active.label || "RFC 3161 TSA (active)"} is the live timestamp.
                    Bitcoin queues a Merkle payload and does not broadcast a mainnet TXID.
                    {!consoleState.entitlements.bitcoinAnchoring ? " Available on Scale." : ""}
                  </span>
                </label>
              </div>
            )}
            <p className="console-help">
              Saving policy stores the draft limits. The live signed mandate stays in force until you issue a new mandate.
            </p>
            <div className="console-actions console-actions-gap">
              <button type="button" onClick={() => void saveSettings()}>Save policy</button>
            </div>
          </div>

          <div className="console-panel">
            <div className="console-copyrow">
              <h2>Install</h2>
              <button type="button" onClick={() => copy("install", installSnippet)}>{copied === "install" ? "Copied" : "Copy"}</button>
            </div>
            <pre>{installSnippet}</pre>

            <div className="console-copyrow">
              <h2>Credentials</h2>
              <button type="button" onClick={() => setKeysRevealed((value) => !value)}>
                {keysRevealed ? "Hide keys" : "Reveal keys"}
              </button>
            </div>
            <p className="console-key">{visibleKey || "Loading workspace…"}</p>
            <p className="console-help">
              Save this API key. Console sessions last 7 days. Paste the key on this page to recover the same workspace.
            </p>
            <div className="console-actions console-actions-gap-sm">
              <button type="button" onClick={() => consoleState && copy("key", consoleState.apiKey)}>
                {copied === "key" ? "Copied" : "Copy API key"}
              </button>
              <a className="console-btn" href="/api/v1/console/public-key.pem">Public key</a>
              <a className="console-btn" href="/api/v1/console/issuer-public-key.pem">Issuer key</a>
            </div>

            <div className="console-copyrow">
              <h3>TypeScript snippet</h3>
              <button type="button" onClick={() => copy("snippet", copySnippet)}>{copied === "snippet" ? "Copied" : "Copy"}</button>
            </div>
            <pre>{snippet}</pre>
            <div className="console-copyrow">
              <h3>Hosted MCP intercept</h3>
              <button type="button" onClick={() => copy("mcp", copyMcpSnippet)}>{copied === "mcp" ? "Copied" : "Copy"}</button>
            </div>
            <pre>{mcpSnippet}</pre>
            <p className="console-help">
              Keys stay masked until you reveal them. Copy still places the live key on the clipboard. Point MCP clients at {window.location.origin}/mcp. Save the refund-bot MCP URL in Policy before an allowed call should execute.
            </p>
            {consoleState?.issuedMandate && (
              <p className="console-help">
                Active mandate {consoleState.issuedMandate.mandateId.slice(0, 12)}… expires {new Date(consoleState.issuedMandate.expiresAt).toLocaleString()}
              </p>
            )}
          </div>
        </section>
      </main>

      {settingsOpen && consoleState && (
        <div className="console-modal">
          <div className="console-modal-card">
            <div className="console-copyrow">
              <h2>Settings</h2>
              <button type="button" onClick={() => setSettingsOpen(false)}>Close</button>
            </div>
            <p className="console-help">
              {consoleState.monthlyGuardedCalls} / {consoleState.monthlyLimit ?? "unlimited"} guarded calls this month.
            </p>
            <label className="console-check">
              <span className="console-row">
                {consoleState.anchoring?.bitcoin.label || "Opt-In Interest / Beta (Queued)"}
                <input
                  type="checkbox"
                  checked={consoleState.bitcoinAnchoringEnabled}
                  disabled={!consoleState.entitlements.bitcoinAnchoring}
                  onChange={(e) => setConsoleState({ ...consoleState, bitcoinAnchoringEnabled: e.target.checked })}
                />
              </span>
              <span className="console-help">
                {consoleState.anchoring?.active.label || "RFC 3161 TSA (active)"} is the live timestamp.
                Bitcoin queues a Merkle payload and does not broadcast a mainnet TXID.
              </span>
            </label>
            <div className="console-actions console-actions-stack">
              {consoleState.checkout?.available ? (
                <>
                  <button type="button" onClick={() => void checkout("pro")} disabled={busy === "checkout"}>
                    {busy === "checkout" ? "Opening checkout…" : consoleState.checkout.simulated ? "Simulate Pro $99" : "Upgrade to Pro $99"}
                  </button>
                  <button type="button" onClick={() => void checkout("scale")} disabled={busy === "checkout"}>
                    {busy === "checkout" ? "Opening checkout…" : consoleState.checkout.simulated ? "Simulate Scale $399" : "Upgrade to Scale $399"}
                  </button>
                  <button type="button" onClick={() => void openBillingPortal()} disabled={busy === "portal"}>
                    {busy === "portal" ? "Opening billing…" : "Manage billing"}
                  </button>
                </>
              ) : (
                <p className="console-help">{consoleState.checkout?.reason || "Paid checkout is not enabled on this site."}</p>
              )}
              <button type="button" onClick={() => void rotateKeys()} disabled={busy === "rotate"}>
                {busy === "rotate" ? "Rotating keys…" : "Rotate sidecar API key and Ed25519 keypair"}
              </button>
            </div>
            <div className="console-actions console-actions-gap">
              <button className="console-ink" type="button" onClick={() => void saveSettings(true)}>Save settings</button>
            </div>
          </div>
        </div>
      )}
      <SiteFooter />
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="console-kpi">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label>
      {label}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
