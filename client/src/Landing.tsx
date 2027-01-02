import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { emptyPlayState, PLAYGROUND_LIMITS, runPlaygroundCall, type PlayState } from "./playground";
import { SiteFooter, SiteHeader } from "./SiteChrome";

const PRESETS = [
  { label: "Refund $25", toolName: "stripe.refund", params: { invoiceId: "inv_25", amountUsd: 25 } },
  { label: "Refund $400", toolName: "stripe.refund", params: { invoiceId: "inv_400", amountUsd: 400 } },
  { label: "Missing amount", toolName: "stripe.refund", params: { invoiceId: "inv_missing" } },
  { label: "Window overrun", toolName: "stripe.refund", params: { invoiceId: "inv_window", amountUsd: 200 } },
  { label: "Loop transfer", toolName: "wallet.transfer", params: { to: "loop", amountUsd: 5 } },
] as const;

const VERIFY_COMMAND = "npx --yes --package @halogate/guard halogate-verify ./receipts.json ./halogate-public-key.pem";

const RECEIPT_SNIPPET = `{
  "tool_name": "stripe.refund",
  "decision": "ALLOW",
  "decision_reason": "WITHIN_MANDATE",
  "receipt_hash": "a3f1c8e29b74d0…",
  "sidecar_signature_b64": "MEUCIQDx9k…"
}`;

export default function Landing() {
  const [play, setPlay] = useState<PlayState>(emptyPlayState);
  const [amount, setAmount] = useState("25");
  const latest = play.receipts[0] ?? null;

  useEffect(() => {
    document.title = "Stop duplicate refunds and $1,000/day overruns | Halogate";
    document.documentElement.classList.remove("dark");
    document.documentElement.classList.add("paper");
  }, []);

  const windowPct = useMemo(
    () => Math.min(100, Math.round((play.spentUsd / PLAYGROUND_LIMITS.cumulativeWindowMaxUsd) * 100)),
    [play.spentUsd],
  );
  const meterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    meterRef.current?.style.setProperty("width", `${windowPct}%`);
  }, [windowPct]);

  function run(input: { toolName: string; params: Record<string, unknown> }) {
    setPlay((current) => runPlaygroundCall(current, input));
  }

  function runAmount() {
    const parsed = Number(amount);
    run({
      toolName: "stripe.refund",
      params: Number.isFinite(parsed) ? { invoiceId: `inv_${parsed}`, amountUsd: parsed } : { invoiceId: "inv_custom" },
    });
  }

  return (
    <div className="landing">
      <SiteHeader />

      <main>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <h1>Stop your AI agent from issuing duplicate refunds or blowing past $1,000/day.</h1>
            <p className="landing-lede">
              Halogate sits in front of the refund call, enforces the USD mandate, and writes a signed receipt before money leaves.
            </p>
            <p className="landing-lede landing-roles">
              A developer connects the bot. Finance or risk keeps the mandate and the receipts.
            </p>
            <div className="landing-hero-actions">
              <a className="landing-ink" href="/docs/partner">Run the ALLOW/DENY check</a>
              <Link className="landing-text-link" href="/console">Open console</Link>
            </div>
          </div>

          <div className="landing-outcomes" aria-label="Two-call ALLOW and DENY check">
            <article className="landing-outcome landing-outcome-allow">
              <p className="landing-label">Call 1 · $25 refund</p>
              <p className="landing-badge landing-badge-allow">ALLOW</p>
              <p>Within the per-action cap. Halogate writes a signed receipt.</p>
              <p className="landing-hash mono">receipt_hash a3f1c8e29b74d0…</p>
            </article>
            <article className="landing-outcome landing-outcome-deny">
              <p className="landing-label">Call 2 · $400 refund, over cap</p>
              <p className="landing-badge landing-badge-deny">DENY</p>
              <p className="mono">PER_ACTION_MAX_USD_EXCEEDED</p>
              <p>Blocked. Halogate writes the DENY receipt before the tool runs.</p>
            </article>
          </div>
        </section>

        <section className="landing-proof" aria-labelledby="proof-title">
          <h2 id="proof-title">What stops the money call</h2>
          <ul>
            <li>Hard USD caps on each action and on the $1,000 daily window.</li>
            <li>Durable spend-window locks so two concurrent calls cannot spend the same remaining budget.</li>
            <li>MCP Idempotency-Key replay protection: a reused key returns the first receipt, a conflicting body returns 409.</li>
            <li>Ed25519-signed receipts for every ALLOW and DENY, written before the tool runs.</li>
          </ul>
        </section>

        <section className="landing-verify" aria-labelledby="verify-title">
          <h2 id="verify-title">Verify a receipt</h2>
          <p>Anyone with the workspace public key can check a receipt bundle offline. A passing run prints OK and the number of receipts verified.</p>
          <div className="landing-verify-grid">
            <pre><code>{RECEIPT_SNIPPET}</code></pre>
            <pre><code>{VERIFY_COMMAND}</code></pre>
          </div>
        </section>

        <section className="landing-instrument" id="demo" aria-labelledby="demo-title">
          <div className="landing-instrument-bar">
            <span id="demo-title">Local Simulation (unsigned)</span>
            <span className="mono">${play.spentUsd.toFixed(2)} of ${PLAYGROUND_LIMITS.cumulativeWindowMaxUsd.toFixed(0)} window</span>
          </div>
          <p className="landing-sim-link">
            Want a real Ed25519-signed ALLOW and DENY receipt?{" "}
            <a href="/docs/partner">Run the live two-call check →</a>
          </p>
          <div className="landing-meter" aria-hidden="true">
            <span ref={meterRef} />
          </div>

          <div className="landing-instrument-body">
            <div className="landing-payload">
              <p className="landing-label">Payload</p>
              <p className="landing-note">
                Browser simulation. No mandate, no live financial tool, no production receipt.
              </p>
              <div className="landing-presets">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      if (preset.label === "Window overrun") {
                        setPlay((current) => {
                          let next = current;
                          while (next.spentUsd + 200 <= PLAYGROUND_LIMITS.cumulativeWindowMaxUsd) {
                            next = runPlaygroundCall(next, {
                              toolName: "stripe.refund",
                              params: { invoiceId: `inv_fill_${next.spentUsd}`, amountUsd: 200 },
                            });
                          }
                          return runPlaygroundCall(next, { toolName: preset.toolName, params: { ...preset.params } });
                        });
                        return;
                      }
                      if (preset.label === "Loop transfer") {
                        setPlay((current) => {
                          let next = current;
                          for (let i = 0; i < 4; i += 1) {
                            next = runPlaygroundCall(next, { toolName: preset.toolName, params: { ...preset.params } });
                          }
                          return next;
                        });
                        return;
                      }
                      run({ toolName: preset.toolName, params: { ...preset.params } });
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <form
                className="landing-amount"
                onSubmit={(event) => {
                  event.preventDefault();
                  runAmount();
                }}
              >
                <label htmlFor="refund-amount">Refund amount, USD</label>
                <div>
                  <input
                    id="refund-amount"
                    inputMode="decimal"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                  />
                  <button type="submit">Run</button>
                </div>
              </form>
              <button className="landing-reset" type="button" onClick={() => setPlay(emptyPlayState())}>
                Reset
              </button>
            </div>

            <div className="landing-receipt" role="status" aria-live="polite">
              <p className="landing-label">Unsigned preview</p>
              {latest ? (
                <>
                  <p className={`landing-stamp landing-stamp-${latest.decision}`}>{latest.decision}</p>
                  <p className="landing-reason">{latest.reason}</p>
                  <dl>
                    <div><dt>Tool</dt><dd className="mono">{latest.toolName}</dd></div>
                    <div><dt>USD</dt><dd className="mono">{latest.requestedUsd === null ? "—" : latest.requestedUsd.toFixed(2)}</dd></div>
                    <div><dt>Hash</dt><dd className="mono">{latest.hash}</dd></div>
                  </dl>
                </>
              ) : (
                <p className="landing-empty">Run a refund. This simulation stamps allow, deny, step-up, or loop stop.</p>
              )}
              <ol className="landing-tape">
                {play.receipts.map((receipt) => (
                  <li key={receipt.id}>
                    <span className={`mono landing-stamp-${receipt.decision}`}>{receipt.decision}</span>
                    <span className="mono">{receipt.toolName}</span>
                    <span className="mono">{receipt.requestedUsd === null ? "—" : receipt.requestedUsd.toFixed(2)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="landing-path" aria-labelledby="how-title">
          <h2 id="how-title">The path a money call takes</h2>
          <ol>
            <li>
              <h3>Issue a money mandate</h3>
              <p>Finance or risk sets the action cap, the 24-hour window, the call rate, and the loop streak. The issuer signs it.</p>
            </li>
            <li>
              <h3>Intercept the tool call</h3>
              <p>A developer points Cursor, Claude Desktop, or the SDK at Halogate. Halogate reads the payload, then decides.</p>
            </li>
            <li>
              <h3>Keep a signed receipt</h3>
              <p>Every decision is hash-chained and Ed25519-signed. RFC 3161 timestamps the batch on the 15-minute job.</p>
            </li>
          </ol>
        </section>

        <section className="landing-pricing" id="pricing" aria-labelledby="pricing-title">
          <h2 id="pricing-title">Plans</h2>
          <p className="landing-pricing-lead">
            You pay for guarded calls. One guarded call is one tool action Halogate decides and receipts. Paid checkout is not enabled yet.
          </p>
          <table>
            <thead>
              <tr>
                <th>Plan</th>
                <th>What you get</th>
                <th>Guarded calls</th>
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Free</td>
                <td data-label="What you get">Refund intercept with the mandate, USD caps, loop stop, and signed receipts</td>
                <td data-label="Guarded calls">10,000 / month</td>
                <td className="mono" data-label="Price">$0</td>
                <td><Link href="/console">Start</Link></td>
              </tr>
              <tr>
                <td>Pro</td>
                <td data-label="What you get">Everything in Free, plus a step-up webhook. A held call waits until a person answers.</td>
                <td data-label="Guarded calls">250,000 / month</td>
                <td className="mono" data-label="Price">$99</td>
                <td className="landing-checkout-off">Checkout not enabled</td>
              </tr>
              <tr>
                <td>Scale</td>
                <td data-label="What you get">Everything in Pro, plus audit-bundle export</td>
                <td data-label="Guarded calls">Above Pro</td>
                <td className="mono" data-label="Price">$399</td>
                <td className="landing-checkout-off">Checkout not enabled</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="landing-partner" id="partner">
          <div>
            <p className="landing-kicker">Design partners</p>
            <h2>Bring one live refund bot.</h2>
            <p>Save the refund-bot MCP upstream URL before a $25 ALLOW is a live refund. Then keep the ALLOW and DENY receipts.</p>
          </div>
          <a className="landing-ink" href="/docs/partner">Run the ALLOW/DENY check</a>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
