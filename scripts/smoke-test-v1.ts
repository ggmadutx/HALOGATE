/**
 * End-to-end Halogate V1 smoke test against a running server.
 *
 * Usage:
 *   HALOGATE_URL=http://localhost:5001 npx tsx scripts/smoke-test-v1.ts
 */

import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { HalogateGuard, HalogatePolicyError, verifyExportPayload } from "../packages/guard-sdk/src/index.ts";

const BASE = process.env.HALOGATE_URL || "http://localhost:5001";

class CookieJar {
  cookie = "";
  capture(response: Response) {
    const raw = response.headers.getSetCookie?.() ?? [];
    const fallback = response.headers.get("set-cookie");
    const values = raw.length > 0 ? raw : fallback ? [fallback] : [];
    for (const value of values) {
      const pair = value.split(";")[0];
      if (pair.startsWith("halogate_session=")) this.cookie = pair;
    }
  }
}

async function request(jar: CookieJar, path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (jar.cookie) headers.set("cookie", jar.cookie);
  const response = await fetch(`${BASE}${path}`, { ...init, headers });
  jar.capture(response);
  return response;
}

async function collect(
  guard: HalogateGuard,
  input: { toolName: string; params: unknown; requestedUsd?: number },
) {
  try {
    const receipt = await guard.guardToolCall(input);
    await guard.flushReceiptAsync(receipt);
    return receipt;
  } catch (err) {
    if (err instanceof HalogatePolicyError) {
      await guard.flushReceiptAsync(err.receipt);
      return err.receipt;
    }
    throw err;
  }
}

async function main() {
  const health = await fetch(`${BASE}/api/health`);
  if (!health.ok) throw new Error(`Server is not healthy at ${BASE}`);
  const home = await fetch(`${BASE}/`);
  const homeType = home.headers.get("content-type") || "";
  if (!home.ok || !homeType.includes("text/html")) {
    throw new Error(`homepage must return HTML 200, got ${home.status} ${homeType}`);
  }
  const homeBody = await home.text();
  if (!homeBody.includes("<html") || homeBody.includes("Halogate is unavailable")) {
    throw new Error("homepage did not return the Halogate HTML document");
  }
  const publicNotices: Array<[string, string]> = [
    ["/trust", "How Halogate earns and keeps trust"],
    ["/security", "Security and vulnerability disclosure"],
    ["/privacy", "Privacy notice"],
    ["/cookies", "Cookie policy"],
    ["/terms", "Terms of use"],
    ["/dpa", "Data processing agreement"],
    ["/subprocessors", "Subprocessor list"],
    ["/status", "Current service status"],
    ["/verify", "Look up a receipt hash"],
  ];
  for (const [path, heading] of publicNotices) {
    const page = await fetch(`${BASE}${path}`);
    const type = page.headers.get("content-type") || "";
    const body = await page.text();
    if (!page.ok || !type.includes("text/html") || !body.includes(heading)) {
      throw new Error(`${path} must return the public notice page, got ${page.status} ${type}`);
    }
    if (body.includes("Stop your AI agent from issuing duplicate refunds or blowing past $1,000/day.")) {
      throw new Error(`${path} returned the landing page instead of the public notice`);
    }
    if (!body.includes("mailto:support@halogate.io") || !body.includes("mailto:security@halogate.io")) {
      throw new Error(`${path} footer must publish support@ and security@`);
    }
  }
  const subprocessors = await fetch(`${BASE}/subprocessors`);
  const subprocessorsBody = await subprocessors.text();
  if (!subprocessorsBody.includes("Google LLC") || !subprocessorsBody.includes("support@")) {
    throw new Error("subprocessors must name Google as the store for published Halogate mail");
  }
  const sitemap = await fetch(`${BASE}/sitemap.xml`);
  const sitemapBody = await sitemap.text();
  if (
    !sitemap.ok ||
    !sitemapBody.includes("https://halogate.io/cookies") ||
    !sitemapBody.includes("https://halogate.io/dpa") ||
    !sitemapBody.includes("https://halogate.io/subprocessors") ||
    !sitemapBody.includes("https://halogate.io/status") ||
    !sitemapBody.includes("https://halogate.io/verify") ||
    !sitemapBody.includes("https://halogate.io/blog/the-assistant-clicked-yes") ||
    !sitemapBody.includes("https://halogate.io/blog/the-400-refund-your-agent-should-never-send")
  ) {
    throw new Error("sitemap must list the cookie policy, DPA, subprocessors, status, verify page, and current blog posts");
  }
  const blogIndex = await fetch(`${BASE}/blog`);
  const blogIndexBody = await blogIndex.text();
  if (!blogIndex.ok || !blogIndexBody.includes("The Assistant Clicked Yes. The Refund Still Needs a Mandate.")) {
    throw new Error("blog index must list the current AI tool integration post");
  }
  const currentPost = await fetch(`${BASE}/blog/the-assistant-clicked-yes`);
  const currentPostBody = await currentPost.text();
  if (
    !currentPost.ok ||
    currentPostBody.includes("This is earlier Halogate writing.") ||
    !currentPostBody.includes("How an AI tool talks to Halogate") ||
    !currentPostBody.includes("HALOGATE_API_KEY") ||
    !currentPostBody.includes("claude_desktop_config.json")
  ) {
    throw new Error("current blog posts must publish without the earlier-writing banner and must keep code identifiers intact");
  }
  const earlierPost = await fetch(`${BASE}/blog/dora-ict-risk-management-crypto`);
  const earlierPostBody = await earlierPost.text();
  if (!earlierPost.ok || !earlierPostBody.includes("This is earlier Halogate writing.")) {
    throw new Error("legacy blog posts must keep the earlier-writing banner");
  }
  const csp = health.headers.get("content-security-policy") || "";
  if (!csp.includes("default-src 'self'") || !csp.includes("frame-ancestors 'none'")) {
    throw new Error(`missing Content-Security-Policy on /api/health: ${csp}`);
  }
  const localTarget = /localhost|127\.0\.0\.1/.test(BASE);
  if (!localTarget && (csp.includes("unsafe-inline") || csp.includes("fonts.googleapis.com"))) {
    throw new Error(`production CSP is too loose on /api/health: ${csp}`);
  }
  if (BASE.startsWith("https://")) {
    const hsts = health.headers.get("strict-transport-security") || "";
    if (!hsts.includes("max-age=")) throw new Error("missing HSTS on HTTPS /api/health");
  }
  if (BASE === "https://halogate.io" || BASE === "https://www.halogate.io") {
    const httpUrl = BASE.replace("https://", "http://") + "/";
    const redirected = await fetch(httpUrl, { redirect: "manual" });
    if (redirected.status !== 301 && redirected.status !== 308) {
      throw new Error(`HTTP ${httpUrl} should redirect to HTTPS, got ${redirected.status}`);
    }
    const location = redirected.headers.get("location") || "";
    if (!location.startsWith("https://")) {
      throw new Error(`HTTP redirect Location must be HTTPS, got ${location}`);
    }
    for (let i = 0; i < 8; i += 1) {
      const scan = await fetch(`${BASE}/?scan=${i}`, {
        headers: { accept: "text/html", "user-agent": "Mozilla/5.0 SecurityHeaders" },
      });
      const scanType = scan.headers.get("content-type") || "";
      if (scan.status !== 200 || !scanType.includes("text/html")) {
        throw new Error(`scanner-style homepage request ${i} got ${scan.status} ${scanType}`);
      }
    }
  }

  const visitorA = new CookieJar();
  const visitorB = new CookieJar();
  const bootA = await request(visitorA, "/api/v1/console/bootstrap", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  const bootB = await request(visitorB, "/api/v1/console/bootstrap", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  if (!bootA.ok || !bootB.ok) {
    throw new Error(`visitor bootstrap failed: ${bootA.status} ${bootB.status}`);
  }
  const orgA = ((await bootA.json()) as { orgProfileId?: string }).orgProfileId;
  const orgB = ((await bootB.json()) as { orgProfileId?: string }).orgProfileId;
  if (!orgA || !orgB || orgA === orgB) {
    throw new Error("new console visitors must receive separate workspaces");
  }
  const resumeA = await request(visitorA, "/api/v1/console/bootstrap", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  const resumedOrg = ((await resumeA.json()) as { orgProfileId?: string }).orgProfileId;
  if (resumedOrg !== orgA) {
    throw new Error("existing console session must keep the same workspace");
  }

  const jar = new CookieJar();
  const email = `smoke-${Date.now()}@halogate.local`;
  const bootstrap = await request(jar, "/api/v1/console/bootstrap", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, name: "Smoke Test" }),
  });
  if (!bootstrap.ok) throw new Error(`bootstrap failed: ${bootstrap.status} ${await bootstrap.text()}`);

  const dashRes = await request(jar, "/api/v1/console");
  const dash = (await dashRes.json()) as {
    apiKey: string;
    publicKeyPem: string;
    orgProfileId: string;
    checkout?: { available?: boolean; simulated?: boolean };
  };
  if (!dash.apiKey || !dash.publicKeyPem) throw new Error("console did not provision sidecar credentials");
  if (typeof dash.checkout?.available !== "boolean") throw new Error("console did not report checkout availability");

  const recoverJar = new CookieJar();
  const recover = await request(recoverJar, "/api/v1/console/recover", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ apiKey: dash.apiKey }),
  });
  if (!recover.ok) throw new Error(`workspace recover failed: ${recover.status} ${await recover.text()}`);
  const recovered = (await recover.json()) as { orgProfileId?: string };
  if (recovered.orgProfileId !== dash.orgProfileId) {
    throw new Error("API key recover must reopen the same workspace");
  }
  const recoveredDash = await request(recoverJar, "/api/v1/console");
  if (!recoveredDash.ok) throw new Error("recovered session could not load the console");

  const sidecar = await fetch(`${BASE}/api/v1/sidecar/bootstrap`, {
    headers: { "x-api-key": dash.apiKey },
  });
  if (!sidecar.ok) throw new Error(`sidecar bootstrap failed: ${sidecar.status}`);
  const sidecarBody = (await sidecar.json()) as { issuedMandate?: { signatureB64?: string }; issuerPublicKeyPem?: string };
  if (!sidecarBody.issuedMandate?.signatureB64 || !sidecarBody.issuerPublicKeyPem) {
    throw new Error("sidecar bootstrap did not return an issued mandate");
  }

  const decisions: string[] = [];
  const guard = await HalogateGuard.quickStart({
    apiKey: dash.apiKey,
    ingestEndpointUrl: `${BASE}/api/v1/receipts`,
    orgProfileId: dash.orgProfileId,
    limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000, maxIdenticalCallStreak: 3 },
    onReceiptEmitted: (receipt) => decisions.push(receipt.decision),
  });

  const allow = await collect(guard, { toolName: "stripe.refund", params: { invoiceId: "allow", amountUsd: 25 } });
  const deny = await collect(guard, { toolName: "stripe.refund", params: { invoiceId: "deny", amountUsd: 400 } });
  const missing = await collect(guard, { toolName: "stripe.refund", params: { invoiceId: "missing" }, requestedUsd: 10 });
  for (let i = 1; i <= 3; i += 1) {
    await collect(guard, { toolName: "stripe.refund", params: { invoiceId: `slice_${i}`, amountUsd: 250 } });
  }
  const stepUp = await collect(guard, { toolName: "stripe.refund", params: { invoiceId: "slice_4", amountUsd: 250 } });
  const loopPayload = { toolName: "wallet.transfer", params: { to: "same", amountUsd: 5 } };
  await collect(guard, loopPayload);
  await collect(guard, loopPayload);
  const loop = await collect(guard, loopPayload);

  const mcpInit = await fetch(`${BASE}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": dash.apiKey },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
  });
  if (!mcpInit.ok) throw new Error(`MCP initialize failed: ${mcpInit.status}`);
  const mcpPayload = {
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: { name: "echo", arguments: { message: "mcp-ok" } },
  };
  const mcpCall = await fetch(`${BASE}/mcp`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": dash.apiKey,
      "idempotency-key": "smoke-mcp-echo",
    },
    body: JSON.stringify(mcpPayload),
  });
  const mcpBody = (await mcpCall.json()) as {
    result?: { content?: Array<{ text?: string }>; _halogate?: { decision?: string; forwarded?: boolean; receiptId?: string } };
    error?: { message?: string };
  };
  if (mcpBody.result?._halogate?.decision !== "ALLOW") {
    throw new Error(`MCP intercept did not allow echo: ${JSON.stringify(mcpBody)}`);
  }
  const mcpReplay = await fetch(`${BASE}/mcp`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": dash.apiKey,
      "idempotency-key": "smoke-mcp-echo",
    },
    body: JSON.stringify(mcpPayload),
  });
  const mcpReplayBody = (await mcpReplay.json()) as {
    result?: { _halogate?: { receiptId?: string } };
  };
  if (mcpReplayBody.result?._halogate?.receiptId !== mcpBody.result?._halogate?.receiptId) {
    throw new Error(`MCP Idempotency-Key replay minted a second receipt: ${JSON.stringify(mcpReplayBody)}`);
  }
  const mcpConflict = await fetch(`${BASE}/mcp`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": dash.apiKey,
      "idempotency-key": "smoke-mcp-echo",
    },
    body: JSON.stringify({ ...mcpPayload, id: 3 }),
  });
  if (mcpConflict.status !== 409) {
    throw new Error(`MCP Idempotency-Key conflict expected 409, got ${mcpConflict.status}`);
  }
  if (mcpBody.result?._halogate?.forwarded !== false) {
    throw new Error(`MCP intercept must not claim a forward without an upstream: ${JSON.stringify(mcpBody)}`);
  }
  if (!mcpBody.result?.content?.[0]?.text?.includes("not forwarded")) {
    throw new Error(`MCP intercept returned a fake tool result: ${JSON.stringify(mcpBody)}`);
  }

  await guard.flushReceiptAsync();
  await new Promise((resolve) => setTimeout(resolve, 250));

  if (allow.decision !== "ALLOW") throw new Error(`expected ALLOW, got ${allow.decision}`);
  if (deny.decision !== "DENY") throw new Error(`expected DENY, got ${deny.decision}`);
  if (missing.decision !== "DENY" || missing.decision_reason !== "AMOUNT_UNDETERMINED") {
    throw new Error(`expected AMOUNT_UNDETERMINED, got ${missing.decision} ${missing.decision_reason}`);
  }
  if (stepUp.decision !== "STEP_UP_REQUIRED") throw new Error(`expected STEP_UP_REQUIRED, got ${stepUp.decision}`);
  if (loop.decision !== "LOOP_DETECTED_DENY") throw new Error(`expected LOOP_DETECTED_DENY, got ${loop.decision}`);

  const retry = await fetch(`${BASE}/api/v1/receipts`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": dash.apiKey,
      "x-sidecar-signature": allow.sidecar_signature_b64,
    },
    body: JSON.stringify(allow),
  });
  if (retry.status !== 200 && retry.status !== 201) {
    throw new Error(`idempotent retry failed: ${retry.status} ${await retry.text()}`);
  }

  const ledgerRes = await request(jar, "/api/v1/receipts");
  const ledger = (await ledgerRes.json()) as {
    receipts: Array<{ decision: string; receiptHash?: string; receipt_hash?: string; merkleBatchId?: string | null }>;
    anchors?: Array<{ receiptId?: string; status?: string }>;
    metrics: { totalGuardedCalls: number };
  };
  if (!ledgerRes.ok) throw new Error(`receipt list failed: ${ledgerRes.status}`);
  const persisted = new Set(ledger.receipts.map((receipt) => receipt.decision));
  for (const decision of ["ALLOW", "DENY", "STEP_UP_REQUIRED", "LOOP_DETECTED_DENY"]) {
    if (!persisted.has(decision)) throw new Error(`missing persisted decision ${decision}`);
  }
  if (!Array.isArray(ledger.anchors) || ledger.anchors.length !== ledger.receipts.length) {
    throw new Error("ledger JSON must include one RFC 3161 anchor row per receipt");
  }
  if (!ledger.anchors.every((anchor) => anchor.status === "pending" || anchor.status === "active")) {
    throw new Error(`ledger anchors must be pending or active: ${JSON.stringify(ledger.anchors.slice(0, 3))}`);
  }
  const verifiedLedger = verifyExportPayload(ledger, dash.publicKeyPem);
  if (!verifiedLedger.ok) {
    throw new Error(`ledger JSON verify failed: ${verifiedLedger.error}`);
  }
  if ((verifiedLedger.pendingAnchors ?? 0) + (verifiedLedger.anchorsChecked ?? 0) !== ledger.receipts.length) {
    throw new Error(
      `ledger verify must report every RFC 3161 anchor: ${JSON.stringify({
        pending: verifiedLedger.pendingAnchors,
        checked: verifiedLedger.anchorsChecked,
        receipts: ledger.receipts.length,
      })}`,
    );
  }
  const lookupHash = String(ledger.receipts[0]?.receiptHash || ledger.receipts[0]?.receipt_hash || "");
  if (!/^[a-f0-9]{64}$/.test(lookupHash)) throw new Error("ledger receipt missing a 64-character hash");
  const lookup = await fetch(`${BASE}/api/v1/receipts/lookup/${lookupHash}`);
  const lookupBody = (await lookup.json()) as { found?: boolean; decision?: string; receiptHash?: string };
  if (!lookup.ok || !lookupBody.found || lookupBody.receiptHash !== lookupHash) {
    throw new Error(`public receipt lookup failed: ${lookup.status} ${JSON.stringify(lookupBody)}`);
  }
  const verifyLookup = await fetch(`${BASE}/verify?hash=${lookupHash}`);
  const verifyHtml = await verifyLookup.text();
  if (!verifyLookup.ok || !verifyHtml.includes("Stored decision") || !verifyHtml.includes(lookupHash)) {
    throw new Error("public /verify page did not show the stored receipt");
  }

  const checkout = await request(jar, "/api/v1/billing/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ plan: "scale" }),
  });
  const checkoutBody = (await checkout.json().catch(() => ({}))) as {
    simulated?: boolean;
    url?: string;
    error?: string;
  };
  const hostedCheckout = Boolean(checkoutBody.url);
  const checkoutUnavailable = checkout.status === 503;
  if (!checkout.ok && !checkoutUnavailable) {
    throw new Error(`scale checkout failed: ${checkout.status} ${JSON.stringify(checkoutBody)}`);
  }
  if (localTarget && !checkoutBody.simulated && !hostedCheckout) {
    throw new Error(`local scale checkout should simulate or return a Stripe Checkout URL: ${checkout.status} ${JSON.stringify(checkoutBody)}`);
  }
  if (checkout.ok && !checkoutBody.simulated && !hostedCheckout) {
    throw new Error(`scale checkout returned an unexpected body: ${JSON.stringify(checkoutBody)}`);
  }

  let verifiedCount = 0;
  let cliOutput = "";
  if (checkoutBody.simulated) {
    const exportRes = await request(jar, "/api/v1/receipts/export-bundle");
    if (!exportRes.ok) throw new Error(`export failed: ${exportRes.status} ${await exportRes.text()}`);
    const bundle = (await exportRes.json()) as {
      format?: string;
      controlMappings?: unknown;
      policyEvidence?: unknown;
      issuerPublicKeyPem?: string;
      issuedMandate?: { signatureB64?: string };
      verification?: { pendingAnchorCount?: number };
    };
    if (bundle.format !== "halogate.audit-bundle.v1") {
      throw new Error(`unexpected bundle format: ${bundle.format}`);
    }
    if ("controlMappings" in bundle || "policyEvidence" in bundle) {
      throw new Error("audit bundle still includes GRC catalogs or policy hashes");
    }
    if (!bundle.issuerPublicKeyPem || !bundle.issuedMandate?.signatureB64) {
      throw new Error("audit bundle is missing the issuer-signed mandate");
    }
    const verified = verifyExportPayload(bundle, dash.publicKeyPem);
    if (!verified.ok) throw new Error(verified.error || "bundle verification failed");
    if (!verified.mandateChecked) throw new Error("bundle verification did not check the issued mandate");

    const dir = mkdtempSync(join(tmpdir(), "halogate-smoke-"));
    const bundlePath = join(dir, "bundle.json");
    const pemPath = join(dir, "public.pem");
    writeFileSync(bundlePath, JSON.stringify(bundle, null, 2));
    writeFileSync(pemPath, dash.publicKeyPem);
    const { spawnSync } = await import("node:child_process");
    const cli = spawnSync("npx", ["tsx", "packages/guard-sdk/src/verify-cli.ts", bundlePath, pemPath], {
      encoding: "utf8",
    });
    if (cli.status !== 0) {
      throw new Error(`halogate-verify exited ${cli.status}: ${cli.stderr || cli.stdout}`);
    }
    verifiedCount = verified.checked;
    cliOutput = cli.stdout.trim();
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        orgProfileId: dash.orgProfileId,
        decisions,
        persisted: ledger.metrics.totalGuardedCalls,
        verified: verifiedCount,
        cli: cliOutput,
        checkout: checkoutBody.simulated ? "simulated" : hostedCheckout ? "hosted" : "unavailable",
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
