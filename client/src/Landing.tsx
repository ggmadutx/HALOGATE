import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { emptyPlayState, PLAYGROUND_LIMITS, runPlaygroundCall, type PlayState } from "./playground";

const PRESETS = [
  { label: "Refund $25", toolName: "stripe.refund", params: { invoiceId: "inv_25", amountUsd: 25 } },
  { label: "Refund $400", toolName: "stripe.refund", params: { invoiceId: "inv_400", amountUsd: 400 } },
  { label: "Missing amount", toolName: "stripe.refund", params: { invoiceId: "inv_missing" } },
  { label: "Window overrun", toolName: "stripe.refund", params: { invoiceId: "inv_window", amountUsd: 200 } },
  { label: "Loop transfer", toolName: "wallet.transfer", params: { to: "loop", amountUsd: 5 } },
] as const;

export default function Landing() {
  const [play, setPlay] = useState<PlayState>(emptyPlayState);
  const [amount, setAmount] = useState("25");
  const latest = play.receipts[0] ?? null;

  useEffect(() => {
    document.title = "Halogate — Agents can move money. You decide if they should.";
    document.documentElement.classList.remove("dark");
    document.documentElement.classList.add("paper");
  }, []);

  const windowPct = useMemo(
    () => Math.min(100, Math.round((play.spentUsd / PLAYGROUND_LIMITS.cumulativeWindowMaxUsd) * 100)),
    [play.spentUsd],
  );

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
      <header className="landing-nav">
        <a className="landing-brand" href="/">
          <img src="/halogate-logo.jpg" alt="" />
          <span>Halogate</span>
        </a>
        <nav aria-label="Primary">
          <a href="#demo">Product</a>
          <a href="#pricing">Pricing</a>
          <a href="/blog">Blog</a>
          <a href="/insights">Insights</a>
        </nav>
        <div className="landing-nav-actions">
          <a className="landing-text-link" href="/console">Open console</a>
          <Link className="landing-ink" href="/console">Start a workspace</Link>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <p className="landing-kicker">Circuit breaker for agent spend</p>
            <h1>Agents can move money. You decide if they should.</h1>
            <p className="landing-lede">
              Halogate sits in front of Stripe MCP and other money tools. It reads the payload USD, applies your mandate, and writes a signed receipt.
            </p>
            <div className="landing-hero-actions">
              <a className="landing-ink" href="#demo">Try a refund</a>
              <Link className="landing-text-link" href="/console">Open the live console</Link>
            </div>
          </div>

          <div className="landing-instrument" id="demo" aria-labelledby="demo-title">
            <div className="landing-instrument-bar">
              <span id="demo-title">Breaker</span>
              <span className="mono">${play.spentUsd.toFixed(2)} of ${PLAYGROUND_LIMITS.cumulativeWindowMaxUsd.toFixed(0)} window</span>
            </div>
            <div className="landing-meter" aria-hidden="true">
              <span style={{ width: `${windowPct}%` }} />
            </div>

            <div className="landing-instrument-body">
              <div className="landing-payload">
                <p className="landing-label">Payload</p>
                <p className="landing-note">
                  Mandate: $250 per action, three identical calls. Illustrative only. The console writes real Ed25519 receipts.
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
                <p className="landing-label">Receipt</p>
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
                  <p className="landing-empty">Run a refund. The breaker stamps allow, deny, step-up, or loop stop.</p>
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
          </div>
        </section>

        <section className="landing-path" aria-labelledby="how-title">
          <h2 id="how-title">The path a money call takes</h2>
          <ol>
            <li>
              <h3>Issue a money mandate</h3>
              <p>Cap the action, the 24-hour window, the call rate, and the loop streak. The issuer signs it.</p>
            </li>
            <li>
              <h3>Intercept the tool call</h3>
              <p>Wrap the SDK or point MCP clients at halogate.io/mcp. Halogate reads the payload, then decides.</p>
            </li>
            <li>
              <h3>Keep a signed receipt</h3>
              <p>Every decision is hash-chained, Ed25519-signed, and timestamped with RFC 3161.</p>
            </li>
          </ol>
        </section>

        <section className="landing-pricing" id="pricing" aria-labelledby="pricing-title">
          <h2 id="pricing-title">Plans</h2>
          <table>
            <thead>
              <tr>
                <th>Plan</th>
                <th>Guarded calls</th>
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Free</td>
                <td>10,000 / month</td>
                <td className="mono">$0</td>
                <td><Link href="/console">Start</Link></td>
              </tr>
              <tr>
                <td>Pro</td>
                <td>250,000 / month, step-up webhooks</td>
                <td className="mono">$99</td>
                <td><Link href="/console">Open console</Link></td>
              </tr>
              <tr>
                <td>Scale</td>
                <td>Unlimited, audit export, Bitcoin opt-in queued</td>
                <td className="mono">$399</td>
                <td><Link href="/console">Open console</Link></td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="landing-partner" id="partner">
          <div>
            <p className="landing-kicker">Design partners</p>
            <h2>Bring one live refund bot.</h2>
            <p>We sit in front of the money path, keep the receipts, and help you get from this breaker to a production intercept.</p>
          </div>
          <Link className="landing-ink" href="/console">Start a workspace</Link>
        </section>
      </main>

      <footer className="landing-footer">
        <span>Halogate</span>
        <a href="/blog">Blog</a>
        <a href="/insights">Insights</a>
        <a href="/console">Console</a>
      </footer>
    </div>
  );
}
